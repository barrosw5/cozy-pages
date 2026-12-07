import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  type Firestore,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { PublicBook } from "../share";
import {
  createFirestoreShareRepository,
  createFirestoreSharedWishlistReader,
} from "./firestoreShareRepository";
import type { SharedWishlist } from "./shareRepository";

// Run with `pnpm test:rules`, which starts the Firestore emulator.
let env: RulesTestEnvironment;

const SHARE = "abcdefghijklmnopqrstuv"; // 22 characters, like the ones the app makes
const copy = { title: "Dune", authors: ["Frank Herbert"], updatedAt: 1000 };

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-cozy-pages",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  // Alice shares her wishlist, with one copy (written without the rules).
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "shares", SHARE), { ownerUid: "alice", createdAt: 1 });
    await setDoc(doc(db, `users/alice/shares/${SHARE}/books/b1`), copy);
    // Alice's private book: nothing in the share rules may ever open it.
    await setDoc(doc(db, "users/alice/books/b1"), {
      title: "Dune",
      authors: [],
      status: "wishlist",
      notes: "private",
      createdAt: 1,
      updatedAt: 1,
    });
  });
});

afterAll(async () => {
  await env.cleanup();
});

const as = (uid: string) =>
  env.authenticatedContext(uid).firestore() as unknown as Firestore;
const visitor = () =>
  env.unauthenticatedContext().firestore() as unknown as Firestore;

describe("who can see a shared wishlist", () => {
  it("anyone with the link, with no account, can read the share and its copies", async () => {
    const db = visitor();
    await assertSucceeds(getDoc(doc(db, "shares", SHARE)));
    await assertSucceeds(
      getDoc(doc(db, `users/alice/shares/${SHARE}/books/b1`)),
    );
    const copies = await assertSucceeds(
      getDocs(collection(db, `users/alice/shares/${SHARE}/books`)),
    );
    expect(copies.size).toBe(1);
  });

  it("nobody can list the shares, and nobody but the owner can find a share by owner", async () => {
    await assertFails(getDocs(collection(visitor(), "shares")));
    await assertFails(getDocs(collection(as("bob"), "shares")));
    await assertFails(
      getDocs(
        query(
          collection(visitor(), "shares"),
          where("ownerUid", "==", "alice"),
        ),
      ),
    );
    await assertFails(
      getDocs(
        query(
          collection(as("bob"), "shares"),
          where("ownerUid", "==", "alice"),
        ),
      ),
    );
    const own = await assertSucceeds(
      getDocs(
        query(
          collection(as("alice"), "shares"),
          where("ownerUid", "==", "alice"),
        ),
      ),
    );
    expect(own.size).toBe(1);
  });

  it("a query across every book of every person stays closed", async () => {
    await assertFails(getDocs(collectionGroup(visitor(), "books")));
    await assertFails(getDocs(collectionGroup(as("bob"), "books")));
  });

  it("her private books are not opened by the share, not even to someone with the link", async () => {
    await assertFails(getDoc(doc(visitor(), "users/alice/books/b1")));
    await assertFails(getDocs(collection(visitor(), "users/alice/books")));
    await assertFails(getDoc(doc(as("bob"), "users/alice/books/b1")));
  });

  it("copies cannot be read through another owner's path, or without a share", async () => {
    await env.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      // Mallory makes a share that names Alice as the owner... which the rules refuse, so write it directly.
      await setDoc(doc(db, "shares", "mallory-share-0123456789"), {
        ownerUid: "mallory",
        createdAt: 1,
      });
      await setDoc(
        doc(db, "users/alice/shares/mallory-share-0123456789/books/x"),
        copy,
      );
      await setDoc(
        doc(db, "users/alice/shares/no-such-share-0123456789/books/x"),
        copy,
      );
    });
    // The share exists but belongs to mallory, not to the owner of this path.
    await assertFails(
      getDoc(
        doc(visitor(), "users/alice/shares/mallory-share-0123456789/books/x"),
      ),
    );
    // There is no such share.
    await assertFails(
      getDoc(
        doc(visitor(), "users/alice/shares/no-such-share-0123456789/books/x"),
      ),
    );
  });
});

describe("who can write", () => {
  it("only the owner makes a share, in her own name and with a long id", async () => {
    const id = "zyxwvutsrqponmlkjihgfe";
    await assertSucceeds(
      setDoc(doc(as("bob"), "shares", id), { ownerUid: "bob", createdAt: 5 }),
    );
    await assertFails(
      setDoc(doc(as("bob"), "shares", "zzzzzzzzzzzzzzzzzzzzzzz"), {
        ownerUid: "alice",
        createdAt: 5,
      }),
    );
    await assertFails(
      setDoc(doc(visitor(), "shares", "yyyyyyyyyyyyyyyyyyyyyyy"), {
        ownerUid: "bob",
        createdAt: 5,
      }),
    );
    // A short id could be guessed.
    await assertFails(
      setDoc(doc(as("bob"), "shares", "short"), {
        ownerUid: "bob",
        createdAt: 5,
      }),
    );
    // No extra fields.
    await assertFails(
      setDoc(doc(as("bob"), "shares", "xxxxxxxxxxxxxxxxxxxxxxx"), {
        ownerUid: "bob",
        createdAt: 5,
        extra: 1,
      }),
    );
  });

  it("a share cannot be changed or taken over, and only its owner can stop it", async () => {
    await assertFails(
      updateDoc(doc(as("alice"), "shares", SHARE), { createdAt: 2 }),
    );
    await assertFails(
      updateDoc(doc(as("bob"), "shares", SHARE), { ownerUid: "bob" }),
    );
    await assertFails(deleteDoc(doc(as("bob"), "shares", SHARE)));
    await assertFails(deleteDoc(doc(visitor(), "shares", SHARE)));
    await assertSucceeds(deleteDoc(doc(as("alice"), "shares", SHARE)));
  });

  it("only the owner writes copies, and only what a visitor may see", async () => {
    const path = `users/alice/shares/${SHARE}/books/b2`;
    await assertSucceeds(
      setDoc(doc(as("alice"), path), {
        ...copy,
        isbn: "9780141439518",
        genres: ["novel"],
      }),
    );
    await assertFails(setDoc(doc(as("bob"), path), copy));
    await assertFails(setDoc(doc(visitor(), path), copy));
    // Her private fields never reach a copy.
    for (const extra of [
      { notes: "x" },
      { rating: 5 },
      { synopsis: "x" },
      { status: "wishlist" },
      { coverImage: "data:image/png;base64,AAAA" },
    ]) {
      await assertFails(setDoc(doc(as("alice"), path), { ...copy, ...extra }));
    }
    await assertFails(setDoc(doc(as("alice"), path), { ...copy, title: "" }));
    await assertFails(
      setDoc(doc(as("alice"), path), { ...copy, isbn: "nope" }),
    );
    await assertFails(
      setDoc(doc(as("alice"), path), {
        ...copy,
        coverUrl: "javascript:alert(1)",
      }),
    );
    await assertSucceeds(deleteDoc(doc(as("alice"), path)));
    await assertFails(
      deleteDoc(doc(as("bob"), `users/alice/shares/${SHARE}/books/b1`)),
    );
  });

  it("stopping the share closes the copies at once", async () => {
    await assertSucceeds(
      getDoc(doc(visitor(), `users/alice/shares/${SHARE}/books/b1`)),
    );
    await deleteDoc(doc(as("alice"), "shares", SHARE));
    await assertFails(
      getDoc(doc(visitor(), `users/alice/shares/${SHARE}/books/b1`)),
    );
    await assertFails(
      getDocs(collection(visitor(), `users/alice/shares/${SHARE}/books`)),
    );
    // Her own cleanup still works.
    await assertSucceeds(
      deleteDoc(doc(as("alice"), `users/alice/shares/${SHARE}/books/b1`)),
    );
  });
});

describe("the share repository, against the rules", () => {
  const wishlistBook = (title: string): PublicBook => ({
    title,
    authors: ["A"],
  });

  it("makes a share, finds it again, and stops it, closing the link", async () => {
    const repo = createFirestoreShareRepository(as("bob"), "bob", () => 7000);
    const { share, synced } = repo.create();
    await synced;
    expect(share.id).toHaveLength(22);
    expect(share.id).toMatch(/^[A-Za-z0-9_-]+$/);

    const found = await new Promise((resolve, reject) => {
      const stop = repo.subscribeShare((s) => {
        if (!s) return;
        stop();
        resolve(s);
      }, reject);
    });
    expect(found).toEqual({ id: share.id, createdAt: 7000 });

    await repo.syncCopies(share.id, {
      upserts: new Map([["b1", wishlistBook("Dune")]]),
      removes: [],
    });
    await assertSucceeds(
      getDoc(doc(visitor(), `users/bob/shares/${share.id}/books/b1`)),
    );

    await repo.stop(share.id);
    await assertFails(
      getDoc(doc(visitor(), `users/bob/shares/${share.id}/books/b1`)),
    );
    // The copies were cleaned up too, not just hidden.
    await env.withSecurityRulesDisabled(async (context) => {
      const left = await getDocs(
        collection(context.firestore(), `users/bob/shares/${share.id}/books`),
      );
      expect(left.size).toBe(0);
    });
  });

  it("writes and deletes hundreds of copies in batches (the rules need no lookups for them)", async () => {
    const repo = createFirestoreShareRepository(as("alice"), "alice");
    const upserts = new Map(
      Array.from(
        { length: 450 },
        (_, i) => [`c${i}`, wishlistBook(`Book ${i}`)] as const,
      ),
    );
    await repo.syncCopies(SHARE, { upserts, removes: ["b1"] });
    const copies = await new Promise<Map<string, PublicBook>>(
      (resolve, reject) => {
        const stop = repo.subscribeCopies(
          SHARE,
          (c) => {
            if (c.size !== 450) return;
            stop();
            resolve(c);
          },
          reject,
        );
      },
    );
    expect(copies.has("b1")).toBe(false);
    expect(copies.get("c449")).toEqual({ title: "Book 449", authors: ["A"] });
    await repo.syncCopies(SHARE, {
      upserts: new Map(),
      removes: [...upserts.keys()],
    });
    await expect(
      new Promise((resolve, reject) => {
        const stop = repo.subscribeCopies(
          SHARE,
          (c) => {
            if (c.size !== 0) return;
            stop();
            resolve(true);
          },
          reject,
        );
      }),
    ).resolves.toBe(true);
  });

  it("refuses to write a copy that is not valid, before touching the database", async () => {
    const repo = createFirestoreShareRepository(as("alice"), "alice");
    await expect(
      repo.syncCopies(SHARE, {
        upserts: new Map([["x", { title: "", authors: [] }]]),
        removes: [],
      }),
    ).rejects.toThrow();
  });
});

describe("the public page, in real time", () => {
  /** Collects what a visitor sees, and waits for a state that passes `check`. */
  const watch = (shareId: string) => {
    const reader = createFirestoreSharedWishlistReader(visitor());
    const seen: SharedWishlist[] = [];
    let wake: (() => void) | null = null;
    const stop = reader.subscribe(shareId, (state) => {
      seen.push(state);
      wake?.();
    });
    const until = (check: (s: SharedWishlist) => boolean) =>
      new Promise<SharedWishlist>((resolve) => {
        const test = () => {
          const hit = seen.find(check);
          if (hit) resolve(hit);
          else wake = test;
        };
        test();
      });
    return { stop, until };
  };

  it("a friend with no account sees the wishlist, then sees a change as it happens, then sees it stopped", async () => {
    const friend = watch(SHARE);
    const first = await friend.until((s) => s.status === "ready");
    expect(first).toMatchObject({
      status: "ready",
      books: [{ id: "b1", copy: { title: "Dune" } }],
    });
    // The copy does not carry her private fields.
    expect(JSON.stringify(first)).not.toContain("private");

    // The owner adds a book to the wishlist: the friend's listener gets it, with nobody reloading.
    const repo = createFirestoreShareRepository(as("alice"), "alice");
    await repo.syncCopies(SHARE, {
      upserts: new Map([["b2", { title: "Emma", authors: ["Jane Austen"] }]]),
      removes: [],
    });
    const changed = await friend.until(
      (s) => s.status === "ready" && s.books.length === 2,
    );
    expect(changed.status).toBe("ready");

    // She stops sharing: the friend sees that the link is no longer valid.
    await repo.stop(SHARE);
    await friend.until((s) => s.status === "missing");
    friend.stop();
  });

  it("a wrong link says the wishlist is missing", async () => {
    const friend = watch("this-share-does-not-exist");
    expect((await friend.until((s) => s.status !== "loading")).status).toBe(
      "missing",
    );
    friend.stop();
  });
});
