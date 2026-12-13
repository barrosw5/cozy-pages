import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  disableNetwork,
  enableNetwork,
  type Firestore,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Book } from "../books";
import { createFirestoreBookRepository } from "./firestoreBookRepository";

// Run with `pnpm test:rules`, which starts the Firestore emulator.
let env: RulesTestEnvironment;

const validBook = {
  title: "Dom Casmurro",
  authors: ["Machado de Assis"],
  status: "read",
  createdAt: 1000,
  updatedAt: 1000,
};

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-cozy-pages",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  // Alice already has one book (written without the rules).
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/alice/books/b1"), validBook);
  });
});

afterAll(async () => {
  await env.cleanup();
});

// The test helper is typed with the old (compat) Firestore, but it is the same
// object the modular functions accept at runtime.
const as = (uid: string) =>
  env.authenticatedContext(uid).firestore() as unknown as Firestore;
const anonymous = () => env.unauthenticatedContext().firestore();

describe("who can touch a book", () => {
  it("the owner can read, list, create, update and delete", async () => {
    const db = as("alice");
    await assertSucceeds(getDoc(doc(db, "users/alice/books/b1")));
    await assertSucceeds(getDocs(collection(db, "users/alice/books")));
    await assertSucceeds(setDoc(doc(db, "users/alice/books/b2"), validBook));
    await assertSucceeds(
      updateDoc(doc(db, "users/alice/books/b1"), {
        title: "Other",
        updatedAt: 2000,
      }),
    );
    await assertSucceeds(deleteDoc(doc(db, "users/alice/books/b1")));
  });

  it("another person can do none of it", async () => {
    const db = as("bob");
    await assertFails(getDoc(doc(db, "users/alice/books/b1")));
    await assertFails(getDocs(collection(db, "users/alice/books")));
    await assertFails(setDoc(doc(db, "users/alice/books/b2"), validBook));
    await assertFails(
      updateDoc(doc(db, "users/alice/books/b1"), { title: "Hacked" }),
    );
    await assertFails(deleteDoc(doc(db, "users/alice/books/b1")));
  });

  it("nobody signed out can do any of it", async () => {
    const db = anonymous();
    await assertFails(getDoc(doc(db, "users/alice/books/b1")));
    await assertFails(getDocs(collection(db, "users/alice/books")));
    await assertFails(setDoc(doc(db, "users/alice/books/b2"), validBook));
    await assertFails(deleteDoc(doc(db, "users/alice/books/b1")));
  });

  it("nobody can list every person's books at once", async () => {
    await assertFails(getDocs(query(collectionGroup(as("alice"), "books"))));
    await assertFails(getDocs(query(collectionGroup(as("bob"), "books"))));
  });

  it("nothing outside users/{uid}/books is open, not even the user's own document", async () => {
    const db = as("alice");
    await assertFails(setDoc(doc(db, "users/alice"), { name: "Alice" }));
    await assertFails(setDoc(doc(db, "other/x"), { a: 1 }));
    await assertFails(getDoc(doc(db, "users/alice/notes/n1")));
  });
});

describe("what a book may contain", () => {
  const create = (data: Record<string, unknown>) =>
    setDoc(doc(as("alice"), "users/alice/books/new"), data);

  it("accepts the optional fields", async () => {
    await assertSucceeds(
      create({
        ...validBook,
        isbn: "9780306406157",
        publisher: "Penguin",
        publishedYear: 1899,
        pageCount: 256,
        notes: "Lent to Ana",
        coverUrl: "https://example.com/cover.jpg",
        spineColor: "#2d5a3d",
        genres: ["Novel", "Classic"],
        synopsis: "A story about jealousy.",
        rating: 4,
        position: 1500.5,
      }),
    );
  });

  it("accepts what she records about reading a book: series, dates, page, review and earlier readings", async () => {
    await assertSucceeds(
      create({
        ...validBook,
        series: "Dune",
        volume: 2,
        startedAt: "2026-01-05",
        finishedAt: "2026-02-10",
        currentPage: 120,
        review: "Slow start, great end.",
        previousReadings: [
          { startedAt: "2020-01-01", finishedAt: "2020-02-01", rating: 4 },
        ],
      }),
    );
  });

  it("accepts a reading date with only the year, or only the month and the year", async () => {
    await assertSucceeds(
      create({ ...validBook, startedAt: "2026", finishedAt: "2026-03" }),
    );
  });

  it("rejects bad reading data: a date that is not a date, a volume of 0, a page of 0, too many readings", async () => {
    await assertFails(create({ ...validBook, startedAt: "05/01/2026" }));
    await assertFails(create({ ...validBook, finishedAt: 20260105 }));
    await assertFails(create({ ...validBook, finishedAt: "2026-3" }));
    await assertFails(create({ ...validBook, finishedAt: "2026--05" }));
    await assertFails(create({ ...validBook, volume: 0 }));
    await assertFails(create({ ...validBook, volume: 1.5 }));
    await assertFails(create({ ...validBook, currentPage: 0 }));
    await assertFails(create({ ...validBook, series: "" }));
    await assertFails(create({ ...validBook, review: "" }));
    await assertFails(create({ ...validBook, previousReadings: "often" }));
    await assertFails(
      create({
        ...validBook,
        previousReadings: Array.from({ length: 51 }, () => ({})),
      }),
    );
  });

  it("rejects a rating outside 1 to 5, a synopsis that is not text, or a position that is not a number", async () => {
    await assertFails(create({ ...validBook, rating: 0 }));
    await assertFails(create({ ...validBook, rating: 6 }));
    await assertFails(create({ ...validBook, rating: 3.5 }));
    await assertFails(create({ ...validBook, synopsis: 42 }));
    await assertFails(create({ ...validBook, synopsis: "x".repeat(5001) }));
    await assertFails(create({ ...validBook, position: "first" }));
  });

  it("rejects a cover that is not a web address, or a spine colour that is not a hex colour", async () => {
    await assertFails(
      create({ ...validBook, coverUrl: "javascript:alert(1)" }),
    );
    await assertFails(create({ ...validBook, coverUrl: 42 }));
    await assertFails(create({ ...validBook, spineColor: "green" }));
    await assertFails(create({ ...validBook, spineColor: "#2D5A3D" }));
  });

  it("accepts a cover picture chosen from her device, and refuses anything else in that field", async () => {
    const picture = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";
    await assertSucceeds(create({ ...validBook, coverImage: picture }));
    await assertFails(
      create({ ...validBook, coverImage: "https://example.com/a.jpg" }),
    );
    await assertFails(
      create({ ...validBook, coverImage: "data:text/html;base64,PGI+" }),
    );
    await assertFails(create({ ...validBook, coverImage: 42 }));
    await assertFails(
      create({
        ...validBook,
        coverImage: `data:image/jpeg;base64,${"A".repeat(200_000)}`,
      }),
    );
  });

  it("rejects genres that are not a short list", async () => {
    await assertFails(create({ ...validBook, genres: "Novel" }));
    await assertFails(
      create({ ...validBook, genres: Array.from({ length: 11 }, () => "x") }),
    );
  });

  it("rejects an empty or missing title", async () => {
    await assertFails(create({ ...validBook, title: "" }));
    const noTitle = Object.fromEntries(
      Object.entries(validBook).filter(([key]) => key !== "title"),
    );
    await assertFails(create(noTitle));
  });

  it("rejects a title that is too long", async () => {
    await assertFails(create({ ...validBook, title: "x".repeat(301) }));
  });

  it("rejects an unknown status", async () => {
    await assertFails(create({ ...validBook, status: "lost" }));
  });

  it("rejects fields that are not part of a book", async () => {
    await assertFails(create({ ...validBook, admin: true }));
  });

  it("rejects wrong types and a bad ISBN", async () => {
    await assertFails(create({ ...validBook, authors: "Machado" }));
    await assertFails(create({ ...validBook, pageCount: "256" }));
    await assertFails(create({ ...validBook, isbn: "123" }));
    await assertFails(create({ ...validBook, createdAt: "today" }));
  });

  it("rejects an update that breaks the rules", async () => {
    await assertFails(
      updateDoc(doc(as("alice"), "users/alice/books/b1"), { status: "lost" }),
    );
    await assertFails(
      updateDoc(doc(as("alice"), "users/alice/books/b1"), { title: "" }),
    );
  });
});

describe("the book repository, against the rules", () => {
  /**
   * Waits until the repository reports a list that passes `check`. The first
   * report can come from the local cache, before the server has answered.
   */
  const waitForList = (
    repo: ReturnType<typeof createFirestoreBookRepository>,
    check: (books: Book[]) => boolean = () => true,
  ) =>
    new Promise<Book[]>((resolve, reject) => {
      const stop = repo.subscribe((books) => {
        if (!check(books)) return;
        stop();
        resolve(books);
      }, reject);
    });

  it("adds, lists, updates and removes a book", async () => {
    const repo = createFirestoreBookRepository(
      as("alice"),
      "alice",
      () => 5000,
    );

    const added = repo.add({ title: "Ulysses", isbn: "9780141182803" });
    await added.synced;
    let books = await waitForList(repo, (list) => list.length === 2);
    expect(books.map((b) => b.title).sort()).toEqual([
      "Dom Casmurro",
      "Ulysses",
    ]);
    expect(books.find((b) => b.id === added.id)).toMatchObject({
      status: "owned",
      createdAt: 5000,
    });

    await repo.update(added.id, { status: "reading", isbn: undefined }).synced;
    books = await waitForList(repo, (list) =>
      list.some((b) => b.id === added.id && b.status === "reading"),
    );
    const updated = books.find((b) => b.id === added.id);
    expect(updated).toMatchObject({ status: "reading", updatedAt: 5000 });
    expect(updated && "isbn" in updated).toBe(false);

    await repo.remove(added.id).synced;
    books = await waitForList(repo, (list) => list.length === 1);
    expect(books.map((b) => b.id)).toEqual(["b1"]);
  });

  it("saves her own order and the rating, and marks an offline edit as pending until the server accepts it", async () => {
    const db = as("alice");
    const repo = createFirestoreBookRepository(db, "alice");
    await waitForList(repo);

    await disableNetwork(db);
    const edit = repo.update("b1", { position: 42.5, rating: 5 });
    const pending = await new Promise<ReadonlySet<string>>(
      (resolve, reject) => {
        const stop = repo.subscribe((books, ids) => {
          if (!books.some((b) => b.id === "b1" && b.rating === 5)) return;
          stop();
          resolve(ids);
        }, reject);
      },
    );
    expect([...pending]).toEqual(["b1"]);

    await enableNetwork(db);
    await edit.synced;
    const settled = await new Promise<ReadonlySet<string>>(
      (resolve, reject) => {
        const stop = repo.subscribe((books, ids) => {
          if (ids.size > 0 || !books.some((b) => b.rating === 5)) return;
          stop();
          resolve(ids);
        }, reject);
      },
    );
    expect(settled.size).toBe(0);
    const books = await waitForList(repo);
    expect(books[0]).toMatchObject({ position: 42.5, rating: 5 });
  });

  it("leaves a damaged document out of the list", async () => {
    await env.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "users/alice/books/bad"), {
        title: "No dates",
      });
    });
    const repo = createFirestoreBookRepository(as("alice"), "alice");
    const books = await waitForList(repo, (list) => list.length === 1);
    expect(books.map((b) => b.id)).toEqual(["b1"]);
  });

  describe("an edit conflict: the same book edited on two devices while both are offline", () => {
    /** Two devices of the same person, each with its own copy of the library. */
    async function twoDevices() {
      const phone = as("alice");
      const laptop = as("alice");
      const onPhone = createFirestoreBookRepository(phone, "alice");
      const onLaptop = createFirestoreBookRepository(laptop, "alice");
      await waitForList(onPhone);
      await waitForList(onLaptop);
      await disableNetwork(phone);
      await disableNetwork(laptop);
      return { phone, laptop, onPhone, onLaptop };
    }

    it("keeps both edits when they touch different fields (each edit changes only its own fields)", async () => {
      const { phone, laptop, onPhone, onLaptop } = await twoDevices();
      const phoneWrite = onPhone.update("b1", { rating: 5 });
      const laptopWrite = onLaptop.update("b1", { notes: "Lent to Ana" });
      await Promise.all([enableNetwork(phone), enableNetwork(laptop)]);
      await Promise.all([phoneWrite.synced, laptopWrite.synced]);
      const [book] = await waitForList(
        createFirestoreBookRepository(as("alice"), "alice"),
        (list) => list.some((b) => b.rating === 5 && b.notes === "Lent to Ana"),
      );
      expect(book).toBeDefined();
    });

    it("keeps the edit that reaches the server last when both change the same field (last write wins)", async () => {
      const { phone, laptop, onPhone, onLaptop } = await twoDevices();
      const first = onPhone.update("b1", { rating: 2 });
      await enableNetwork(phone);
      await first.synced;
      // The laptop made its own edit while offline, and sends it later: it wins.
      const second = onLaptop.update("b1", { rating: 4 });
      await enableNetwork(laptop);
      await second.synced;
      const books = await waitForList(
        createFirestoreBookRepository(as("alice"), "alice"),
        (list) => list.some((b) => b.rating === 4),
      );
      expect(books.find((b) => b.id === "b1")?.rating).toBe(4);
    });

    it("never loses a book that was edited on one device and deleted on the other: the delete wins and the edit is refused", async () => {
      const { phone, laptop, onPhone, onLaptop } = await twoDevices();
      const removal = onPhone.remove("b1");
      const edit = onLaptop.update("b1", { rating: 5 });
      await enableNetwork(phone);
      await removal.synced;
      await enableNetwork(laptop);
      // Updating a document that no longer exists is refused: the book does not come back by surprise.
      await expect(edit.synced).rejects.toThrow();
      const books = await waitForList(
        createFirestoreBookRepository(as("alice"), "alice"),
        (list) => list.length === 0,
      );
      expect(books).toEqual([]);
    });
  });

  it("refuses to add a book without a title, before touching the database", () => {
    const repo = createFirestoreBookRepository(as("alice"), "alice");
    expect(() => repo.add({ title: " " })).toThrow();
  });

  it("adds many books at once, in several batches, with their order, covers and all", async () => {
    const repo = createFirestoreBookRepository(
      as("alice"),
      "alice",
      () => 7000,
    );
    // 450 books pass the 400 writes of one batch, and a few carry a big device cover.
    const cover = `data:image/jpeg;base64,${"A".repeat(150_000)}`;
    const inputs = Array.from({ length: 450 }, (_, i) => ({
      title: `Book ${i}`,
      position: 10_000 + i,
      ...(i % 100 === 0 ? { coverImage: cover } : {}),
    }));
    const added = repo.addMany(inputs);
    expect(added.ids).toHaveLength(450);
    expect(new Set(added.ids).size).toBe(450);
    await added.synced;
    const books = await waitForList(repo, (list) => list.length === 451);
    expect(books.find((b) => b.title === "Book 449")).toMatchObject({
      position: 10_449,
      createdAt: 7000,
      status: "owned",
    });
    expect(books.filter((b) => b.coverImage)).toHaveLength(5);
  });

  it("keeps the date a restored book was added, and stamps the others with now", async () => {
    const repo = createFirestoreBookRepository(
      as("alice"),
      "alice",
      () => 9000,
    );
    await repo.addMany([{ title: "Old", createdAt: 123 }, { title: "New" }])
      .synced;
    const books = await waitForList(repo, (list) => list.length === 3);
    expect(books.find((b) => b.title === "Old")?.createdAt).toBe(123);
    expect(books.find((b) => b.title === "New")?.createdAt).toBe(9000);
  });

  it("writes none of a batch when one book is not valid", async () => {
    const repo = createFirestoreBookRepository(as("alice"), "alice");
    expect(() =>
      repo.addMany([{ title: "Fine" }, { title: "" }, { title: "Also fine" }]),
    ).toThrow();
    const books = await waitForList(repo, (list) => list.length >= 1);
    expect(books.map((b) => b.id)).toEqual(["b1"]);
  });

  it("rejects the sync of a batch the rules refuse", async () => {
    const repo = createFirestoreBookRepository(as("bob"), "alice");
    await expect(repo.addMany([{ title: "Sneaky" }]).synced).rejects.toThrow();
  });

  it("rejects the sync of a write the rules refuse", async () => {
    const repo = createFirestoreBookRepository(as("bob"), "alice");
    await expect(repo.add({ title: "Sneaky" }).synced).rejects.toThrow();
  });

  it("reports an error when another person tries to follow the books", async () => {
    const repo = createFirestoreBookRepository(as("bob"), "alice");
    await expect(waitForList(repo)).rejects.toThrow();
  });
});
