"use client";

import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { Book, BookStatus } from "@/lib/books";
import {
  filterBooks,
  genresOf,
  shelfBooks,
  hasFilters,
  NO_FILTERS,
  type BookFilters,
} from "@/lib/filterBooks";
import { isGenre } from "@/lib/genres";
import { sortBooks, type SortKey } from "@/lib/sortBooks";

/**
 * The search, filters and sorting of the library, and the books that pass them.
 *
 * @param books - All the books.
 * @returns The filters and the sort, the functions that change them, the genres
 *   that exist, `sorted` (the books that can show, in the chosen order: the wishlist
 *   only when its status is chosen) and `results` (the books that match, in that same order).
 */
export function useLibraryFilters(books: Book[]): {
  filters: BookFilters;
  active: boolean;
  genres: string[];
  sort: SortKey;
  sorted: Book[];
  results: Book[];
  setSort: (sort: SortKey) => void;
  setQuery: (query: string) => void;
  toggleStatus: (status: BookStatus) => void;
  setGenre: (genre: string | null) => void;
  clear: () => void;
} {
  const genreNames = useTranslations("Genres");
  const genreText = (genre: string) =>
    isGenre(genre) ? genreNames(genre) : genre;
  const [filters, setFilters] = useState<BookFilters>(NO_FILTERS);
  const [sort, setSort] = useState<SortKey>("custom");
  // The wishlist is a shelf of its own: it is part of the library only when its status is chosen.
  const shelf = useMemo(() => shelfBooks(books, filters), [books, filters]);
  const sorted = useMemo(() => sortBooks(shelf, sort), [shelf, sort]);
  // A genre is searched by its name in the page's language ("Clássico", "Classic").
  /* eslint-disable react-hooks/exhaustive-deps -- genreText only changes with the language */
  const results = useMemo(
    () => filterBooks(sorted, filters, genreText),
    [sorted, filters],
  );
  /* eslint-enable react-hooks/exhaustive-deps */

  return {
    filters,
    active: hasFilters(filters),
    genres: genresOf(shelf),
    sort,
    sorted,
    results,
    setSort,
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
