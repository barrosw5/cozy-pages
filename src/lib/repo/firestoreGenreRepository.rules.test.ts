import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, type Firestore } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { GenreSetting } from "../genreCatalog";
import { createFirestoreGenreRepository } from "./firestoreGenreRepository";

// Run with `pnpm test:rules`, which starts the Firestore emulator.
let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-cozy-pages",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    for (const [id, genres] of [
      ["b1", ["novel", "c-zines000"]],
      ["b2", ["c-zines000"]],
      ["b3", ["poetry"]],
    ] as const) {
      await setDoc(doc(db, `users/alice/books/${id}`), {
        title: id,
        authors: [],
        status: "owned",
        genres,
        createdAt: 1,
        updatedAt: 1,
      });
    }
  });
});

afterAll(async () => {
  await env.cleanup();
});

const as = (uid: string) =>
  env.authenticatedContext(uid).firestore() as unknown as Firestore;
const book = async (id: string) =>
  (await getDoc(doc(as("alice"), `users/alice/books/${id}`))).data();

/** The settings as the repository reads them, once. */
const settingsOf = (uid: string) =>
  new Promise<GenreSetting[]>((resolve, reject) => {
    const stop = createFirestoreGenreRepository(as(uid), uid).subscribe(
      (settings) => {
        stop();
        resolve(settings);
      },
      reject,
    );
  });

describe("who can touch her types", () => {
  const valid = { name: "Zines", updatedAt: 1 };

  it("the owner reads and writes, nobody else does", async () => {
    await assertSucceeds(
      setDoc(doc(as("alice"), "users/alice/genres/c-zines000"), valid),
    );
    await assertFails(
      setDoc(doc(as("bob"), "users/alice/genres/c-zines000"), valid),
    );
    await assertFails(getDoc(doc(as("bob"), "users/alice/genres/c-zines000")));
    await assertFails(
      setDoc(
        doc(
          env.unauthenticatedContext().firestore() as unknown as Firestore,
          "users/alice/genres/c-zines000",
        ),
        valid,
      ),
    );
  });

  it("refuses a type of her own with no name, a bad id, extra fields and bad values", async () => {
    const db = as("alice");
    await assertFails(
      setDoc(doc(db, "users/alice/genres/c-zines000"), { updatedAt: 1 }),
    );
    await assertFails(setDoc(doc(db, "users/alice/genres/c-x"), valid));
    await assertFails(setDoc(doc(db, "users/alice/genres/no spaces"), valid));
    await assertFails(
      setDoc(doc(db, "users/alice/genres/novel"), { ...valid, color: "red" }),
    );
    await assertFails(
      setDoc(doc(db, "users/alice/genres/novel"), { name: "", updatedAt: 1 }),
    );
    await assertFails(
      setDoc(doc(db, "users/alice/genres/novel"), {
        name: "x".repeat(61),
        updatedAt: 1,
      }),
    );
    await assertFails(
      setDoc(doc(db, "users/alice/genres/novel"), {
        hidden: "yes",
        updatedAt: 1,
      }),
    );
    await assertFails(
      setDoc(doc(db, "users/alice/genres/novel"), { name: "Romance" }),
    );
  });
});

describe("the repository of her types", () => {
  it("makes a type, renames it, and renames and hides a type of the list", async () => {
    const repo = createFirestoreGenreRepository(
      as("alice"),
      "alice",
      () => 5,
      () => "c-mine0000",
    );
    const { id, synced } = repo.create("  Zines  ");
    expect(id).toBe("c-mine0000");
    await synced;
    await repo.rename(id, "Fanzines");
    await repo.rename("lovestory", "Romance hot");
    await repo.remove("cooking", []);
    expect(await settingsOf("alice")).toEqual(
      expect.arrayContaining([
        { id: "c-mine0000", name: "Fanzines" },
        { id: "lovestory", name: "Romance hot" },
        { id: "cooking", hidden: true },
      ]),
    );

    await repo.resetName("lovestory");
    await repo.restore("cooking");
    const after = await settingsOf("alice");
    expect(after.find((s) => s.id === "lovestory")).toEqual({
      id: "lovestory",
    });
    expect(after.find((s) => s.id === "cooking")).toEqual({ id: "cooking" });
  });

  it("deleting a type of her own takes it off the books that have it, and leaves the rest", async () => {
    const repo = createFirestoreGenreRepository(as("alice"), "alice");
    await repo.rename("c-zines000", "Zines");
    await repo.remove("c-zines000", ["b1", "b2"]);
    expect((await book("b1"))?.genres).toEqual(["novel"]);
    expect((await book("b2"))?.genres).toEqual([]);
    expect((await book("b3"))?.genres).toEqual(["poetry"]);
    expect((await settingsOf("alice")).some((s) => s.id === "c-zines000")).toBe(
      false,
    );
  });

  it("puts back the types of a backup with their ids", async () => {
    const repo = createFirestoreGenreRepository(as("alice"), "alice");
    await repo.put([
      { id: "c-zines000", name: "Zines" },
      { id: "cooking", hidden: true },
    ]);
    expect(await settingsOf("alice")).toEqual(
      expect.arrayContaining([
        { id: "c-zines000", name: "Zines" },
        { id: "cooking", hidden: true },
      ]),
    );
  });

  it("hiding a type of the list takes it off the books too", async () => {
    const repo = createFirestoreGenreRepository(as("alice"), "alice");
    await repo.remove("poetry", ["b3"]);
    expect((await book("b3"))?.genres).toEqual([]);
  });
});
