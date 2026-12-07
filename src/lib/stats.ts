import type { Book } from "./books";
import { cleanGenres } from "./genres";

/**
 * One finished reading of a book. A book read twice has two. These are what
 * the statistics count; the rules for what counts are:
 *
 * - A reading counts when it has a finish date. The reading a book has now counts
 *   only while its status is "read" (a book being read again, or put back on the wishlist, is not finished);
 *   the earlier readings always count, since they were finished.
 * - A reading is in the year of its finish date.
 * - Reading a book again counts again, as another book read that year.
 */
export type FinishedReading = {
  bookId: string;
  title: string;
  /** `YYYY-MM-DD`. */
  finishedAt: string;
  rating?: number;
  pageCount?: number;
  genres: string[];
  /** Whether this is a re-read (not the first reading of the book). */
  reread: boolean;
};

/**
 * Lists every finished reading of her books.
 *
 * @param books - Her books (never the demo ones).
 * @returns The readings, oldest finish first.
 */
export function readingsOf(books: readonly Book[]): FinishedReading[] {
  const readings: FinishedReading[] = [];
  for (const book of books) {
    const genres = cleanGenres(book.genres ?? []);
    const earlier = (book.previousReadings ?? []).filter((r) => r.finishedAt);
    const shared = {
      bookId: book.id,
      title: book.title,
      genres,
      pageCount: book.pageCount,
    };
    earlier.forEach((reading, index) => {
      readings.push({
        ...shared,
        finishedAt: reading.finishedAt!,
        rating: reading.rating,
        reread: index > 0,
      });
    });
    if (book.status === "read" && book.finishedAt) {
      readings.push({
        ...shared,
        finishedAt: book.finishedAt,
        rating: book.rating,
        reread: earlier.length > 0 || (book.previousReadings?.length ?? 0) > 0,
      });
    }
  }
  return readings.sort(
    (a, b) =>
      a.finishedAt.localeCompare(b.finishedAt) ||
      a.title.localeCompare(b.title),
  );
}

/**
 * How many of her read books have no finish date, so no year to count them in.
 * Showing it lets her reconcile the numbers with her own count.
 *
 * @param books - Her books.
 * @returns The number of books with the status "read" and no finish date.
 */
export function undatedReadCount(books: readonly Book[]): number {
  return books.filter((book) => book.status === "read" && !book.finishedAt)
    .length;
}

/** The years that have at least one finished reading, newest first. */
export function yearsOf(readings: readonly FinishedReading[]): number[] {
  return [
    ...new Set(readings.map((r) => Number(r.finishedAt.slice(0, 4)))),
  ].sort((a, b) => b - a);
}

/** What one year of reading adds up to. */
export type YearSummary = {
  year: number;
  /** Readings finished that year (a re-read counts again). */
  books: number;
  /** How many of them were re-reads. */
  rereads: number;
  /** Pages of the books finished that year (those with a page count). */
  pages: number;
  /** How many readings have no page count, so are missing from `pages`. */
  withoutPages: number;
  /** The mean of her ratings that year (one decimal's worth), or `null` when none is rated. */
  averageRating: number | null;
  /** Readings finished in each month: January is index 0. */
  perMonth: number[];
  /** Readings by genre, most first (a book with two genres counts in both). */
  byGenre: { genre: string; count: number }[];
  /** The longest and the shortest book finished (among those with pages). */
  longest: { title: string; pages: number } | null;
  shortest: { title: string; pages: number } | null;
  /** The best-rated book finished (the first one finished, on a tie). */
  best: { title: string; rating: number } | null;
};

/**
 * Adds up one year of reading.
 *
 * @param readings - Every finished reading (see `readingsOf`).
 * @param year - The year, for example 2026.
 * @returns The totals. A year with nothing in it gives zeros and `null`s.
 */
export function summarizeYear(
  readings: readonly FinishedReading[],
  year: number,
): YearSummary {
  const mine = readings.filter((r) => r.finishedAt.startsWith(`${year}-`));
  const perMonth = Array.from({ length: 12 }, () => 0);
  const genres = new Map<string, number>();
  for (const reading of mine) {
    const month = Number(reading.finishedAt.slice(5, 7)) - 1;
    perMonth[month] = (perMonth[month] ?? 0) + 1;
    for (const genre of reading.genres)
      genres.set(genre, (genres.get(genre) ?? 0) + 1);
  }
  const rated = mine.filter((r) => r.rating !== undefined);
  const paged = mine.filter((r) => r.pageCount !== undefined);
  const byPages = [...paged].sort((a, b) => a.pageCount! - b.pageCount!);
  const longest = byPages.at(-1);
  const shortest = byPages[0];
  const best = rated.reduce<FinishedReading | null>(
    (top, r) => (!top || r.rating! > top.rating! ? r : top),
    null,
  );
  return {
    year,
    books: mine.length,
    rereads: mine.filter((r) => r.reread).length,
    pages: paged.reduce((sum, r) => sum + r.pageCount!, 0),
    withoutPages: mine.length - paged.length,
    averageRating:
      rated.length === 0
        ? null
        : Math.round(
            (rated.reduce((s, r) => s + r.rating!, 0) / rated.length) * 10,
          ) / 10,
    perMonth,
    byGenre: [...genres]
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre)),
    longest: longest
      ? { title: longest.title, pages: longest.pageCount! }
      : null,
    shortest: shortest
      ? { title: shortest.title, pages: shortest.pageCount! }
      : null,
    best: best ? { title: best.title, rating: best.rating! } : null,
  };
}

/**
 * Readings finished in each year, to compare years.
 *
 * @param readings - Every finished reading.
 * @returns One entry per year that has any, newest first.
 */
export function booksPerYear(
  readings: readonly FinishedReading[],
): { year: number; count: number }[] {
  return yearsOf(readings).map((year) => ({
    year,
    count: readings.filter((r) => r.finishedAt.startsWith(`${year}-`)).length,
  }));
}
