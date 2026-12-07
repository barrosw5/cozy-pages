"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { bookStatusSchema, type Book, type BookStatus } from "@/lib/books";
import {
  filterBooks,
  genresOf,
  shelfBooks,
  hasFilters,
  NO_FILTERS,
  type BookFilters,
} from "@/lib/filterBooks";
import { isGenre } from "@/lib/genres";
import { readStored, writeStored } from "@/lib/persisted";
import { SORT_KEYS, sortBooks, type SortKey } from "@/lib/sortBooks";

/** What is kept of the filters on this device: not the words she typed, which are for now. */
const keptSchema = z.object({
  sort: z.enum(SORT_KEYS),
  statuses: z.array(bookStatusSchema),
  genre: z.string().nullable(),
  seriesId: z.string().nullable().catch(null),
});

/**
 * The search, filters and sorting of the library, and the books that pass them.
 *
 * @param books - All the books.
 * @param persistKey - Where to keep the sort, the status filter and the genre on this device, so a
 *   reload or a change of language comes back to the same list. Leave out to keep nothing.
 * @returns The filters and the sort, the functions that change them, the genres
 *   that exist, `sorted` (the books that can show, in the chosen order: the wishlist
 *   only when its status is chosen) and `results` (the books that match, in that same order).
 */
export function useLibraryFilters(
  books: Book[],
  persistKey?: string,
): {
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
  setSeries: (seriesId: string | null) => void;
  clear: () => void;
} {
  const genreNames = useTranslations("Genres");
  const genreText = (genre: string) =>
    isGenre(genre) ? genreNames(genre) : genre;
  const kept = useMemo(
    () =>
      persistKey
        ? readStored(persistKey, keptSchema, {
            sort: "custom",
            statuses: [],
            genre: null,
            seriesId: null,
          })
        : null,
    [persistKey],
  );
  const [filters, setFilters] = useState<BookFilters>(() =>
    kept
      ? { ...NO_FILTERS, statuses: kept.statuses, genre: kept.genre }
      : NO_FILTERS,
  );
  const [sort, setSort] = useState<SortKey>(kept?.sort ?? "custom");
  useEffect(() => {
    if (persistKey) {
      writeStored(persistKey, {
        sort,
        statuses: filters.statuses,
        genre: filters.genre,
        seriesId: filters.seriesId,
      });
    }
  }, [persistKey, sort, filters.statuses, filters.genre, filters.seriesId]);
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
    setSeries: (seriesId) => setFilters((f) => ({ ...f, seriesId })),
    clear: () => setFilters(NO_FILTERS),
  };
}
