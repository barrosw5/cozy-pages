import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  booksPerYear,
  readingsOf,
  summarizeYear,
  undatedReadCount,
  yearsOf,
} from "./stats";

const book = (id: string, extra: Partial<Book> = {}): Book => ({
  id,
  title: `Book ${id}`,
  authors: [],
  status: "read",
  createdAt: 1,
  updatedAt: 1,
  ...extra,
});

/**
 * A small library counted by hand:
 *
 * 2025: A (300 p, 5 stars, fantasy), B (100 p, 3 stars, fantasy + novel)
 * 2026: C (500 p, 4 stars, history) in March, D (no pages, no rating) in March,
 *       A again (re-read, 4 stars) in December
 * Not counted: E (reading), F (wishlist), G (read with no date), H (status owned with a stale date)
 */
const library: Book[] = [
  book("A", {
    pageCount: 300,
    genres: ["fantasy"],
    finishedAt: "2026-12-20",
    rating: 4,
    previousReadings: [
      { startedAt: "2025-02-01", finishedAt: "2025-02-20", rating: 5 },
    ],
  }),
  book("B", {
    pageCount: 100,
    genres: ["fantasy", "novel"],
    finishedAt: "2025-07-04",
    rating: 3,
  }),
  book("C", {
    pageCount: 500,
    genres: ["history"],
    finishedAt: "2026-03-10",
    rating: 4,
  }),
  book("D", { finishedAt: "2026-03-30" }),
  book("E", {
    status: "reading",
    startedAt: "2026-12-01",
    finishedAt: "2026-01-01",
  }),
  book("F", { status: "wishlist" }),
  book("G"),
  book("H", { status: "owned", finishedAt: "2026-05-05" }),
];

describe("readingsOf", () => {
  it("counts a finished reading of every kind and nothing else, oldest first", () => {
    const readings = readingsOf(library);
    expect(readings.map((r) => `${r.bookId}@${r.finishedAt}`)).toEqual([
      "A@2025-02-20",
      "B@2025-07-04",
      "C@2026-03-10",
      "D@2026-03-30",
      "A@2026-12-20",
    ]);
  });

  it("marks the second reading of a book as a re-read, and not the first", () => {
    const readings = readingsOf(library);
    expect(readings.filter((r) => r.reread).map((r) => r.bookId)).toEqual([
      "A",
    ]);
    expect(
      readings.find((r) => r.bookId === "A" && r.finishedAt.startsWith("2025"))
        ?.reread,
    ).toBe(false);
  });

  it("does not count a book that is being read again until it is finished", () => {
    const again = book("A", {
      status: "reading",
      startedAt: "2027-01-01",
      previousReadings: [{ finishedAt: "2026-01-01" }],
    });
    expect(readingsOf([again]).map((r) => r.finishedAt)).toEqual([
      "2026-01-01",
    ]);
  });
});

describe("undatedReadCount", () => {
  it("counts the read books that have no finish date", () => {
    expect(undatedReadCount(library)).toBe(1);
  });
});

describe("yearsOf and booksPerYear", () => {
  it("lists the years newest first, with their counts", () => {
    const readings = readingsOf(library);
    expect(yearsOf(readings)).toEqual([2026, 2025]);
    expect(booksPerYear(readings)).toEqual([
      { year: 2026, count: 3 },
      { year: 2025, count: 2 },
    ]);
  });
});

describe("summarizeYear", () => {
  const readings = readingsOf(library);

  it("adds up 2026 as counted by hand", () => {
    const s = summarizeYear(readings, 2026);
    expect(s.books).toBe(3);
    expect(s.rereads).toBe(1);
    // C 500 + A 300; D has no pages.
    expect(s.pages).toBe(800);
    expect(s.withoutPages).toBe(1);
    // (4 + 4) / 2: D has no rating and is left out of the mean.
    expect(s.averageRating).toBe(4);
    expect(s.perMonth).toEqual([0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
    expect(s.byGenre).toEqual([
      { genre: "fantasy", count: 1 },
      { genre: "history", count: 1 },
    ]);
    expect(s.longest).toEqual({ title: "Book C", pages: 500 });
    expect(s.shortest).toEqual({ title: "Book A", pages: 300 });
    expect(s.best).toEqual({ title: "Book C", rating: 4 });
  });

  it("adds up 2025 as counted by hand", () => {
    const s = summarizeYear(readings, 2025);
    expect(s.books).toBe(2);
    expect(s.rereads).toBe(0);
    expect(s.pages).toBe(400);
    expect(s.averageRating).toBe(4);
    expect(s.byGenre).toEqual([
      { genre: "fantasy", count: 2 },
      { genre: "novel", count: 1 },
    ]);
    expect(s.best).toEqual({ title: "Book A", rating: 5 });
  });

  it("gives zeros for a year with nothing in it", () => {
    expect(summarizeYear(readings, 2020)).toMatchObject({
      books: 0,
      pages: 0,
      averageRating: null,
      longest: null,
      best: null,
      byGenre: [],
    });
  });

  it("rounds the mean to one decimal", () => {
    const three = [
      book("1", { finishedAt: "2026-01-01", rating: 5 }),
      book("2", { finishedAt: "2026-01-02", rating: 4 }),
      book("3", { finishedAt: "2026-01-03", rating: 4 }),
    ];
    expect(summarizeYear(readingsOf(three), 2026).averageRating).toBe(4.3);
  });
});
