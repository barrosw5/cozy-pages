"use client";

import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useSheetFilter } from "@/hooks/useSheetFilter";
import type { Book } from "@/lib/books";
import { filterBooks, NO_FILTERS } from "@/lib/filterBooks";
import { isGenre } from "@/lib/genres";
import {
  ALL_BOOKS,
  applySheetFilter,
  finishYears,
  listOrder,
  type SheetFilter,
} from "@/lib/sheetFilter";
import { sortBooks } from "@/lib/sortBooks";

/** What she can choose to see on the shelves: the wishlist is a shelf of its own and is only in the list. */
export const SHELF_KINDS = ["all", "tbr", "read"] as const;
/** What she can choose to see in the list. */
export const LIST_KINDS = [
  "all",
  "reading",
  "tbr",
  "read",
  "wishlist",
] as const;

/**
 * What the sheets of the library show: the books of the shelves and of the list, each with
 * the filter chosen in its own corner menu, and the search and collection of the list.
 *
 * @param books - All her books.
 * @param persistKey - Where to keep the two filters on this device, so a reload or a change of
 *   language comes back to the same choice (the words she typed are not kept). Leave out to keep nothing.
 * @returns For the shelf: `shelfBooks` (every book that can stand on it, in her order) and
 *   `shelfVisible` (the ones the filter keeps), with `canReorder` (the order can be changed only
 *   while the filter shows every book) and the years she can choose. For the list: `listBooks`,
 *   already filtered, searched and put in order. And the functions that change each.
 */
export function useLibraryFilters(books: Book[], persistKey?: string) {
  const genreNames = useTranslations("Genres");
  const genreText = (genre: string) =>
    isGenre(genre) ? genreNames(genre) : genre;
  const shelf = useSheetFilter(persistKey && `${persistKey}-shelf`, [
    ...SHELF_KINDS,
    "year",
  ]);
  const list = useSheetFilter(persistKey && `${persistKey}-list`, LIST_KINDS);
  const [query, setQuery] = useState("");
  const [seriesId, setSeriesId] = useState<string | null>(null);

  const inOrder = useMemo(() => sortBooks(books, "custom"), [books]);
  const shelfBooks = useMemo(
    () => applySheetFilter(inOrder, ALL_BOOKS),
    [inOrder],
  );
  const shelfVisible = useMemo(
    () => applySheetFilter(shelfBooks, shelf.filter),
    [shelfBooks, shelf.filter],
  );
  const years = useMemo(() => finishYears(books), [books]);
  /* eslint-disable react-hooks/exhaustive-deps -- genreText only changes with the language */
  const listBooks = useMemo(() => {
    const chosen = listOrder(
      applySheetFilter(inOrder, list.filter),
      list.filter,
    );
    return filterBooks(
      chosen,
      {
        ...NO_FILTERS,
        query,
        seriesId,
        // `filterBooks` leaves the wishlist out unless it is asked for.
        statuses: list.filter.kind === "wishlist" ? ["wishlist"] : [],
      },
      genreText,
    );
  }, [inOrder, list.filter, query, seriesId]);
  /* eslint-enable react-hooks/exhaustive-deps */

  return {
    shelfFilter: shelf.filter,
    setShelfFilter: shelf.setFilter,
    shelfBooks,
    shelfVisible,
    years,
    canReorder: shelf.filter.kind === "all",
    listFilter: list.filter,
    setListFilter: list.setFilter as (filter: SheetFilter) => void,
    listBooks,
    query,
    setQuery,
    seriesId,
    setSeriesId,
    /** Whether the list is narrowed by anything (so an empty list is "no results", not "nothing yet"). */
    listNarrowed:
      list.filter.kind !== "all" || query.trim() !== "" || seriesId !== null,
  };
}
