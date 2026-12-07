"use client";

import { useMemo } from "react";
import type { Book } from "@/lib/books";
import {
  favoriteBook,
  genreShares,
  readingsOf,
  topAuthors,
  undatedReadCount,
  yearMostRead,
} from "@/lib/stats";

/**
 * What the statistics sheet shows, worked out from her books: the finished readings,
 * the five authors she read most, her favourite book, the genres, the year she read most
 * in, and how many read books have no finish date (so they cannot be counted).
 *
 * @param books - Her books (the demo books have no finish date, so they count for nothing).
 */
export function useStats(books: Book[]) {
  return useMemo(() => {
    const readings = readingsOf(books);
    return {
      readings,
      authors: topAuthors(readings, 5),
      favorite: favoriteBook(books),
      genres: genreShares(readings, 5),
      busiestYear: yearMostRead(readings),
      undated: undatedReadCount(books),
    };
  }, [books]);
}
