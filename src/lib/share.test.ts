import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  diffCopies,
  newShareId,
  publicBookSchema,
  publicToBook,
  SHARE_ID_MIN,
  toPublicBook,
  type PublicBook,
} from "./share";

const book = (id: string, extra: Partial<Book> = {}): Book => ({
  id,
  title: `Book ${id}`,
  authors: ["Ana"],
  status: "wishlist",
  createdAt: 1,
  updatedAt: 1,
  ...extra,
});

describe("toPublicBook", () => {
  it("keeps the facts and never her own words, rating or picture", () => {
    const copy = toPublicBook(
      book("1", {
        isbn: "9780141439518",
        publisher: "Penguin",
        publishedYear: 1813,
        pageCount: 432,
        genres: ["novel", "Clássico", "nonsense"],
        coverUrl: "https://c/1.jpg",
        spineColor: "#aabbcc",
        notes: "private notes",
        rating: 5,
        synopsis: "my thoughts",
        coverImage: "data:image/jpeg;base64,AAAA",
        position: 3,
      }),
    );
    expect(copy).toEqual({
      title: "Book 1",
      authors: ["Ana"],
      isbn: "9780141439518",
      publisher: "Penguin",
      publishedYear: 1813,
      pageCount: 432,
      genres: ["novel", "classic"],
      coverUrl: "https://c/1.jpg",
      spineColor: "#aabbcc",
    });
    expect(JSON.stringify(copy)).not.toMatch(/private|thoughts|rating|base64/);
    expect(publicBookSchema.safeParse(copy).success).toBe(true);
  });

  it("leaves out what the book does not have", () => {
    expect(toPublicBook(book("1"))).toEqual({
      title: "Book 1",
      authors: ["Ana"],
    });
  });
});

describe("newShareId", () => {
  it("is long, made of URL-safe characters, and different each time", () => {
    const ids = Array.from({ length: 50 }, newShareId);
    expect(new Set(ids).size).toBe(50);
    for (const id of ids) {
      expect(id).toHaveLength(22);
      expect(id.length).toBeGreaterThanOrEqual(SHARE_ID_MIN);
      expect(id).toMatch(/^[A-Za-z0-9_-]+$/);
    }
  });
});

describe("diffCopies", () => {
  const copies = (entries: [string, PublicBook][]) => new Map(entries);

  it("writes the wishlist books that have no copy, and nothing for the others", () => {
    const changes = diffCopies(
      [
        book("1"),
        book("2", { status: "owned" }),
        book("3", { status: "read" }),
      ],
      copies([]),
    );
    expect([...changes.upserts.keys()]).toEqual(["1"]);
    expect(changes.removes).toEqual([]);
  });

  it("writes a copy whose book changed, and not one that is the same", () => {
    const same = toPublicBook(book("1"));
    const changes = diffCopies(
      [book("1"), book("2", { title: "New title" })],
      copies([
        ["1", same],
        ["2", toPublicBook(book("2"))],
      ]),
    );
    expect([...changes.upserts.keys()]).toEqual(["2"]);
  });

  it("deletes the copy of a book that left the wishlist or was deleted", () => {
    const changes = diffCopies(
      [book("1", { status: "owned" })],
      copies([
        ["1", toPublicBook(book("1"))],
        ["gone", { title: "Gone", authors: [] }],
      ]),
    );
    expect(changes.removes.sort()).toEqual(["1", "gone"]);
    expect(changes.upserts.size).toBe(0);
  });

  it("changes nothing when the copies already match", () => {
    const changes = diffCopies(
      [book("1")],
      copies([["1", toPublicBook(book("1"))]]),
    );
    expect(changes.upserts.size).toBe(0);
    expect(changes.removes).toEqual([]);
  });

  it("changes nothing for her private edits (a rating or a note), which are not in the copy", () => {
    const changes = diffCopies(
      [book("1", { rating: 4, notes: "private" })],
      copies([["1", toPublicBook(book("1"))]]),
    );
    expect(changes.upserts.size).toBe(0);
  });
});

describe("publicToBook", () => {
  it("makes a wishlist book the grid can show", () => {
    expect(publicToBook("x", { title: "Dune", authors: [] })).toMatchObject({
      id: "x",
      title: "Dune",
      status: "wishlist",
    });
  });
});
