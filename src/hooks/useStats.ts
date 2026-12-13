"use client";

import { useMemo } from "react";
import type { Book } from "@/lib/books";
import {
  favoriteBook,
  genreShares,
  readingsOf,
  topAuthors,
  undatedReadCount,
  yearTotals,
} from "@/lib/stats";

/**
 * What the statistics sheet shows, worked out from her books: the finished readings,
 * the books and pages of this year, the five authors she read most, her favourite book,
 * the genres, and how many read books have no finish date (so they cannot be counted).
 *
 * @param books - Her books (the demo books have no finish date, so they count for nothing).
 */
export function useStats(books: Book[]) {
  return useMemo(() => {
    // The year is read when the books change; the sheet is not left open across New Year.
    const year = new Date().getFullYear();
    const readings = readingsOf(books);
    return {
      readings,
      authors: topAuthors(readings, 5),
      favorite: favoriteBook(books),
      genres: genreShares(readings, 5),
      thisYear: yearTotals(readings, year),
      undated: undatedReadCount(books),
    };
  }, [books]);
}
