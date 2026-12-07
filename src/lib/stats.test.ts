import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  favoriteBook,
  finishDays,
  genreShares,
  readingsOf,
  topAuthors,
  undatedReadCount,
  yearMostRead,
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
    authors: ["Ana"],
    pageCount: 300,
    genres: ["fantasy"],
    finishedAt: "2026-12-20",
    rating: 4,
    previousReadings: [
      { startedAt: "2025-02-01", finishedAt: "2025-02-20", rating: 5 },
    ],
  }),
  book("B", {
    authors: ["Ana", "Bruno"],
    pageCount: 100,
    genres: ["fantasy", "novel"],
    finishedAt: "2025-07-04",
    rating: 3,
  }),
  book("C", {
    authors: ["Bruno"],
    pageCount: 500,
    genres: ["history"],
    finishedAt: "2026-03-10",
    rating: 4,
  }),
  book("D", { authors: ["Carla"], finishedAt: "2026-03-30" }),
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

describe("yearsOf and yearMostRead", () => {
  const readings = readingsOf(library);

  it("lists the years newest first", () => {
    expect(yearsOf(readings)).toEqual([2026, 2025]);
  });

  it("finds the year with the most readings (a re-read counts again)", () => {
    // 2026: C, D and A again; 2025: A and B.
    expect(yearMostRead(readings)).toEqual({ year: 2026, count: 3 });
  });

  it("takes the latest year on a tie, and nothing with no readings", () => {
    const tie = [
      book("1", { finishedAt: "2024-01-01" }),
      book("2", { finishedAt: "2025-01-01" }),
    ];
    expect(yearMostRead(readingsOf(tie))).toEqual({ year: 2025, count: 1 });
    expect(yearMostRead([])).toBeNull();
  });
});

describe("topAuthors", () => {
  it("ranks the authors by readings, counting a book with two authors for both", () => {
    // Ana: A twice (2025 and 2026) + B = 3; Bruno: B + C = 2; Carla: D = 1.
    expect(topAuthors(readingsOf(library))).toEqual([
      { author: "Ana", count: 3 },
      { author: "Bruno", count: 2 },
      { author: "Carla", count: 1 },
    ]);
  });

  it("gives at most the limit, and breaks ties alphabetically", () => {
    const many = ["Zed", "Bea", "Ann"].map((author, i) =>
      book(String(i), { authors: [author], finishedAt: "2026-01-01" }),
    );
    expect(topAuthors(readingsOf(many), 2).map((a) => a.author)).toEqual([
      "Ann",
      "Bea",
    ]);
  });

  it("never counts the same author twice for one reading", () => {
    const twice = book("1", {
      authors: ["Ana", "Ana"],
      finishedAt: "2026-01-01",
    });
    expect(topAuthors(readingsOf([twice]))).toEqual([
      { author: "Ana", count: 1 },
    ]);
  });
});

describe("favoriteBook", () => {
  it("is the best-rated book she read", () => {
    // A is 4 stars now, B 3, C 4, D none; the earlier 5 stars of A is an old reading.
    expect(favoriteBook(library)?.id).toBe("A");
  });

  it("takes the one finished last when ratings tie", () => {
    // A (finished 2026-12-20) and C (2026-03-10) both have 4.
    expect(favoriteBook(library)?.id).toBe("A");
    const older = book("X", { rating: 5, finishedAt: "2020-01-01" });
    const newer = book("Y", { rating: 5, finishedAt: "2021-01-01" });
    expect(favoriteBook([older, newer])?.id).toBe("Y");
  });

  it("ignores books that are not read, or not rated", () => {
    const reading = book("R", { status: "reading", rating: 5 });
    const unrated = book("U");
    expect(favoriteBook([reading, unrated])).toBeNull();
  });
});

describe("genreShares", () => {
  it("splits the readings by genre and groups the small ones together", () => {
    const shares = genreShares(readingsOf(library), 2);
    // fantasy: A twice + B = 3; history: 1; novel: 1 (alphabetical on a tie).
    expect(shares.genres).toEqual([
      { genre: "fantasy", count: 3 },
      { genre: "history", count: 1 },
    ]);
    expect(shares.others).toBe(1);
  });

  it("gives nothing for readings with no genre", () => {
    expect(
      genreShares(readingsOf([book("1", { finishedAt: "2026-01-01" })])),
    ).toEqual({ genres: [], others: 0 });
  });
});

describe("finishDays", () => {
  it("lists the days of a month she finished a book on, once each", () => {
    const readings = readingsOf([
      ...library,
      book("Z", { finishedAt: "2026-03-10" }),
    ]);
    expect(finishDays(readings, 2026, 2)).toEqual([10, 30]);
    expect(finishDays(readings, 2026, 11)).toEqual([20]);
    expect(finishDays(readings, 2026, 5)).toEqual([]);
    expect(finishDays(readings, 2024, 2)).toEqual([]);
  });
});
