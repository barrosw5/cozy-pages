"use client";

import { useState } from "react";
import type { Book, BookStatus } from "@/lib/books";
import {
  filterBooks,
  genresOf,
  hasFilters,
  NO_FILTERS,
  type BookFilters,
} from "@/lib/filterBooks";

/**
 * The search and filters of the library, and the books that pass them.
 *
 * @param books - All the books.
 * @returns The filters, the functions that change them, the genres that exist
 *   and `results` (the books that match, in the same order).
 */
export function useLibraryFilters(books: Book[]): {
  filters: BookFilters;
  active: boolean;
  genres: string[];
  results: Book[];
  setQuery: (query: string) => void;
  toggleStatus: (status: BookStatus) => void;
  setGenre: (genre: string | null) => void;
  clear: () => void;
} {
  const [filters, setFilters] = useState<BookFilters>(NO_FILTERS);

  return {
    filters,
    active: hasFilters(filters),
    genres: genresOf(books),
    results: filterBooks(books, filters),
    setQuery: (query) => setFilters((f) => ({ ...f, query })),
    toggleStatus: (status) =>
      setFilters((f) => ({
        ...f,
        statuses: f.statuses.includes(status)
          ? f.statuses.filter((s) => s !== status)
          : [...f.statuses, status],
      })),
    setGenre: (genre) => setFilters((f) => ({ ...f, genre })),
    clear: () => setFilters(NO_FILTERS),
  };
}
