import { describe, expect, it } from "vitest";
import { demoBooksFor } from "./demoBooks";
import {
  favoriteBook,
  genreShares,
  readingsOf,
  topAuthors,
  yearMostRead,
  yearsOf,
} from "./stats";

describe("the demo books", () => {
  const books = demoBooksFor("en");
  const readings = readingsOf(books);

  it("have enough finished readings, over several years and months, for the statistics to show something", () => {
    expect(readings.length).toBeGreaterThanOrEqual(10);
    expect(yearsOf(readings)).toEqual([2026, 2025, 2024]);
    const months = new Set(readings.map((r) => r.finishedAt.slice(0, 7)));
    expect(months.size).toBeGreaterThanOrEqual(8);
  });

  it("have varied statistics: an author read twice, a favourite, several genres and a busiest year", () => {
    const authors = topAuthors(readings);
    expect(authors[0]).toEqual({ author: "Jane Austen", count: 2 });
    expect(favoriteBook(books)?.rating).toBe(5);
    expect(genreShares(readings).genres.length).toBeGreaterThanOrEqual(3);
    expect(yearMostRead(readings)?.year).toBe(2026);
  });

  it("keep their wishlist and the books being read, which are not counted", () => {
    expect(books.some((b) => b.status === "wishlist")).toBe(true);
    expect(books.some((b) => b.status === "reading")).toBe(true);
    expect(books.every((b) => b.status !== "read" || b.finishedAt)).toBe(true);
  });
});
