import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, type Firestore } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { planSeriesMigration, seriesIdFor, type Series } from "../series";
import { createFirestoreSeriesRepository } from "./firestoreSeriesRepository";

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
    for (const [id, extra] of [
      ["b1", { series: "Haikyuu!!", volume: 1 }],
      ["b2", { series: "Haikyuu!!", volume: 2 }],
      ["b3", {}],
    ] as const) {
      await setDoc(doc(db, `users/alice/books/${id}`), {
        title: id,
        authors: [],
        status: "owned",
        createdAt: 1,
        updatedAt: 1,
        ...extra,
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
  (
    await getDoc(
      doc(
        env.authenticatedContext("alice").firestore() as unknown as Firestore,
        `users/alice/books/${id}`,
      ),
    )
  ).data();

describe("who can touch a series", () => {
  const valid = {
    name: "Haikyuu!!",
    totalVolumes: 45,
    createdAt: 1,
    updatedAt: 1,
  };

  it("the owner reads and writes, nobody else does", async () => {
    await assertSucceeds(
      setDoc(doc(as("alice"), "users/alice/series/x"), valid),
    );
    await assertFails(setDoc(doc(as("bob"), "users/alice/series/x"), valid));
    await assertFails(
      setDoc(
        doc(
          env.unauthenticatedContext().firestore() as unknown as Firestore,
          "users/alice/series/x",
        ),
        valid,
      ),
    );
    await assertSucceeds(getDoc(doc(as("alice"), "users/alice/series/x")));
    await assertFails(getDoc(doc(as("bob"), "users/alice/series/x")));
  });

  it("refuses a series that is not valid: no name, a total of 0, other fields", async () => {
    const write = (data: object) =>
      setDoc(doc(as("alice"), "users/alice/series/y"), data);
    await assertFails(write({ ...valid, name: "" }));
    await assertFails(write({ ...valid, totalVolumes: 0 }));
    await assertFails(write({ ...valid, totalVolumes: 1.5 }));
    await assertFails(write({ ...valid, extra: true }));
    await assertFails(write({ name: "No dates" }));
    await assertSucceeds(
      write({ name: "No total", createdAt: 1, updatedAt: 1 }),
    );
  });

  it("a book can name its series by id", async () => {
    const book = {
      title: "T",
      authors: [],
      status: "owned",
      createdAt: 1,
      updatedAt: 1,
    };
    await assertSucceeds(
      setDoc(doc(as("alice"), "users/alice/books/n1"), {
        ...book,
        seriesId: "sabc",
        volume: 2,
      }),
    );
    await assertFails(
      setDoc(doc(as("alice"), "users/alice/books/n2"), {
        ...book,
        seriesId: "",
      }),
    );
    await assertFails(
      setDoc(doc(as("alice"), "users/alice/books/n3"), {
        ...book,
        seriesId: 7,
      }),
    );
  });
});

describe("the series repository, against the rules", () => {
  const read = (repo: ReturnType<typeof createFirestoreSeriesRepository>) =>
    new Promise<Series[]>((resolve, reject) => {
      const stop = repo.subscribe((list) => {
        stop();
        resolve(list);
      }, reject);
    });

  it("makes a series, and the same name is the same series (it updates it)", async () => {
    const repo = createFirestoreSeriesRepository(
      as("alice"),
      "alice",
      () => 5000,
    );
    const first = repo.save({ name: "Haikyuu!!", totalVolumes: 40 });
    await first.synced;
    const again = repo.save({ name: "  haikyuu!! ", totalVolumes: 45 });
    await again.synced;
    expect(again.id).toBe(first.id);
    expect(first.id).toBe(seriesIdFor("Haikyuu!!"));
    const list = await read(repo);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ name: "haikyuu!!", totalVolumes: 45 });
    expect(() => repo.save({ name: " " })).toThrow();
  });

  it("links the books that only have a name to a series, and takes the plain name away", async () => {
    const repo = createFirestoreSeriesRepository(as("alice"), "alice");
    const books = await Promise.all(
      ["b1", "b2", "b3"].map(async (id) => ({ id, ...(await book(id)) })),
    );
    const plan = planSeriesMigration(
      books.map((b) => ({ ...(b as object), id: b.id }) as never),
      [],
    );
    expect(plan.create).toHaveLength(1);
    await repo.migrate(plan);
    const id = seriesIdFor("Haikyuu!!");
    expect(await book("b1")).toMatchObject({ seriesId: id, volume: 1 });
    expect(await book("b1")).not.toHaveProperty("series");
    expect(await book("b3")).not.toHaveProperty("seriesId");
    expect((await read(repo))[0]).toMatchObject({ id, name: "Haikyuu!!" });
    // Running it again has nothing to do.
    const second = planSeriesMigration(
      (await Promise.all(
        ["b1", "b2", "b3"].map(async (bid) => ({
          id: bid,
          ...(await book(bid)),
        })),
      )) as never,
      await read(repo),
    );
    expect(second).toEqual({ create: [], link: [] });
  });

  it("renaming moves the books to the new series, and deleting lets them go but keeps their volume", async () => {
    const repo = createFirestoreSeriesRepository(as("alice"), "alice");
    const { id } = repo.save({ name: "Haikyu", totalVolumes: 45 });
    await repo.migrate({
      create: [],
      link: [
        { bookId: "b1", seriesId: id },
        { bookId: "b2", seriesId: id },
      ],
    });
    const edited = repo.edit(id, { name: "Haikyuu!!", totalVolumes: 45 }, [
      "b1",
      "b2",
    ]);
    await edited.synced;
    expect(edited.id).toBe(seriesIdFor("Haikyuu!!"));
    expect((await read(repo)).map((s) => s.name)).toEqual(["Haikyuu!!"]);
    expect(await book("b1")).toMatchObject({ seriesId: edited.id });

    await repo.remove(edited.id, ["b1", "b2"]);
    expect(await read(repo)).toEqual([]);
    expect(await book("b1")).not.toHaveProperty("seriesId");
    expect(await book("b1")).toMatchObject({ volume: 1 });
    expect(expect.anything()).toBeDefined();
  });
});
