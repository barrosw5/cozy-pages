import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  positionBetween,
  positionForMove,
  positionForShelfMove,
  positionOf,
  sortBooks,
  moveItem,
  placeAtEnd,
} from "./sortBooks";

const book = (id: string, extra: Partial<Book> = {}): Book => ({
  id,
  title: id,
  authors: [],
  status: "owned",
  createdAt: Number(id.charCodeAt(0)),
  updatedAt: 0,
  ...extra,
});
const ids = (books: Book[]) => books.map((b) => b.id).join("");

describe("positionOf", () => {
  it("uses the position, or the time it was added", () => {
    expect(positionOf({ position: 5, createdAt: 99 })).toBe(5);
    expect(positionOf({ createdAt: 99 })).toBe(99);
  });
});

describe("sortBooks", () => {
  it("keeps her own order, with unmoved books by when they were added", () => {
    const list = [
      book("c"),
      book("a", { position: 1000 }),
      book("b", { position: 500 }),
    ];
    // a=99 added -> position 99 for "c" (createdAt 99); b=500; a=1000
    expect(ids(sortBooks(list, "custom"))).toBe("cba");
  });

  it("sorts by title ignoring accents and case", () => {
    const list = [
      book("1", { title: "Zebra" }),
      book("2", { title: "Éça" }),
      book("3", { title: "abc" }),
    ];
    expect(ids(sortBooks(list, "title"))).toBe("321");
  });

  it("sorts by the first author, books with none last", () => {
    const list = [
      book("1"),
      book("2", { authors: ["Saramago"] }),
      book("3", { authors: ["Austen"] }),
    ];
    expect(ids(sortBooks(list, "author"))).toBe("321");
  });

  it("puts the newest first when sorting by when it was added", () => {
    const list = [
      book("1", { createdAt: 1 }),
      book("2", { createdAt: 3 }),
      book("3", { createdAt: 2 }),
    ];
    expect(ids(sortBooks(list, "added"))).toBe("231");
  });

  it("sorts by year, oldest first, and by rating, best first, with the unknown last", () => {
    const list = [
      book("1"),
      book("2", { publishedYear: 1990, rating: 3 }),
      book("3", { publishedYear: 1899, rating: 5 }),
    ];
    expect(ids(sortBooks(list, "year"))).toBe("321");
    expect(ids(sortBooks(list, "rating"))).toBe("321");
  });

  it("does not change the list it receives", () => {
    const list = [book("b"), book("a")];
    sortBooks(list, "title");
    expect(ids(list)).toBe("ba");
  });
});

describe("positionBetween", () => {
  it("lands between two neighbours", () => {
    expect(positionBetween(10, 20)).toBe(15);
  });
  it("goes one step past either end", () => {
    expect(positionBetween(undefined, 20)).toBeLessThan(20);
    expect(positionBetween(10, undefined)).toBeGreaterThan(10);
  });
});

describe("positionForMove", () => {
  const ordered = [
    book("a", { position: 10 }),
    book("b", { position: 20 }),
    book("c", { position: 30 }),
  ];
  const after = (id: string, to: number) => {
    const position = positionForMove(ordered, id, to);
    return ids(
      sortBooks(
        ordered.map((b) =>
          b.id === id ? { ...b, position: position ?? 0 } : b,
        ),
        "custom",
      ),
    );
  };

  it("moves a book to the start, the middle and the end", () => {
    expect(after("c", 0)).toBe("cab");
    expect(after("a", 1)).toBe("bac");
    expect(after("a", 2)).toBe("bca");
  });

  it("changes nothing when the book stays or is unknown", () => {
    expect(positionForMove(ordered, "b", 1)).toBeNull();
    expect(positionForMove(ordered, "zzz", 0)).toBeNull();
  });

  it("keeps the place inside the list when asked for one outside it", () => {
    expect(after("a", 99)).toBe("bca");
  });
});

describe("positionForShelfMove", () => {
  // The wishlist book sits between two others in her own order, but it is not on the shelf.
  const all = [
    book("a", { position: 10 }),
    book("w", { position: 15, status: "wishlist" }),
    book("b", { position: 20 }),
    book("c", { position: 30 }),
  ];
  const after = (id: string, to: number) => {
    const position = positionForShelfMove(all, id, to);
    return ids(
      sortBooks(
        all.map((b) => (b.id === id ? { ...b, position: position ?? 0 } : b)),
        "custom",
      ).filter((b) => b.status !== "wishlist"),
    );
  };

  it("counts only the books of the shelf, so the book lands where it was dropped", () => {
    // Index 1 on the shelf (a, b, c) is between a and b, not after the wishlist book.
    expect(after("c", 1)).toBe("acb");
    expect(after("a", 2)).toBe("bca");
  });

  it("does not move a wishlist book", () => {
    expect(positionForShelfMove(all, "w", 0)).toBeNull();
  });
});

describe("moveItem", () => {
  const list = [{ id: "a" }, { id: "b" }, { id: "c" }];
  const order = (items: readonly { id: string }[]) =>
    items.map((i) => i.id).join("");

  it("puts an item in a new place, without changing the list", () => {
    expect(order(moveItem(list, "a", 2))).toBe("bca");
    expect(order(moveItem(list, "c", 0))).toBe("cab");
    expect(order(list)).toBe("abc");
  });

  it("keeps the place inside the list, and ignores an unknown item", () => {
    expect(order(moveItem(list, "a", 99))).toBe("bca");
    expect(moveItem(list, "zzz", 0)).toEqual(list);
  });
});

describe("placeAtEnd", () => {
  const existing = [
    book("a", { position: 5000 }),
    book("b", { createdAt: 99 }),
  ];

  it("puts the batch after every book she has, one step apart", () => {
    const placed = placeAtEnd([{ title: "x" }, { title: "y" }], existing, 1000);
    expect(placed).toEqual([
      { title: "x", position: 5001 },
      { title: "y", position: 5002 },
    ]);
  });

  it("starts after now when she has fewer books than that", () => {
    expect(placeAtEnd([{ title: "x" }], [], 1000)).toEqual([
      { title: "x", position: 1001 },
    ]);
  });

  it("keeps the order a backup had, and puts books with no place last", () => {
    const placed = placeAtEnd(
      [
        { title: "late", position: 9 },
        { title: "none" },
        { title: "early", position: 2 },
      ],
      [],
      0,
    );
    expect(placed.map((p) => p.title)).toEqual(["early", "late", "none"]);
    expect(placed.map((p) => p.position)).toEqual([1, 2, 3]);
  });
});
