import { z } from "zod";
import type { Book } from "./books";

/**
 * Which books a sheet of the library shows: every book she has (the wishlist
 * apart), only the ones she is reading, the ones still to read (TBR), the
 * ones she has read, the wishlist, or the ones she finished in a year.
 */
export const sheetFilterSchema = z.union([
  z.object({
    kind: z.enum(["all", "reading", "tbr", "read", "wishlist"]),
  }),
  z.object({
    kind: z.literal("year"),
    year: z.number().int().min(1).max(9999),
  }),
]);
export type SheetFilter = z.infer<typeof sheetFilterSchema>;

/** Every book she has, the wishlist apart. */
export const ALL_BOOKS: SheetFilter = { kind: "all" };

/** The year (as a number) a `YYYY-MM-DD` date is in. */
function yearOfDay(day: string): number {
  return Number(day.slice(0, 4));
}

/**
 * Whether she finished the book in a year, in her current reading or in an
 * earlier one (a book she read again counts in each year she finished it).
 */
function finishedIn(book: Book, year: number): boolean {
  if (book.status === "read" && book.finishedAt)
    return yearOfDay(book.finishedAt) === year;
  return false;
}

/**
 * Keeps the books a filter asks for.
 *
 * @param books - Her books.
 * @param filter - What to show.
 * @returns The matching books, in the same order. "All" leaves out the wishlist,
 *   which is a shelf of its own and only shows when it is asked for.
 */
export function applySheetFilter(
  books: readonly Book[],
  filter: SheetFilter,
): Book[] {
  switch (filter.kind) {
    case "all":
      return books.filter((book) => book.status !== "wishlist");
    case "tbr":
      return books.filter((book) => book.status === "owned");
    case "reading":
    case "read":
    case "wishlist":
      return books.filter((book) => book.status === filter.kind);
    case "year":
      return books.filter((book) => finishedIn(book, filter.year));
  }
}

/**
 * The years she finished at least one book in, newest first (the choices of the
 * "year" filter).
 *
 * @param books - Her books.
 */
export function finishYears(books: readonly Book[]): number[] {
  const years = new Set<number>();
  for (const book of books) {
    if (book.status === "read" && book.finishedAt)
      years.add(yearOfDay(book.finishedAt));
  }
  return [...years].sort((a, b) => b - a);
}

/**
 * Puts the finished books of a list in the order she finished them (the last one
 * first); the other lists keep the order they come in (her own order).
 *
 * @param books - The books of a list.
 * @param filter - The filter that made the list.
 */
export function listOrder(books: readonly Book[], filter: SheetFilter): Book[] {
  if (filter.kind !== "read" && filter.kind !== "year") return [...books];
  return [...books].sort((a, b) =>
    (b.finishedAt ?? "").localeCompare(a.finishedAt ?? ""),
  );
}
