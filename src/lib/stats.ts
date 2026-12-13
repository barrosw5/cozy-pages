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
  authors: string[];
  /** `YYYY-MM-DD`, or `YYYY-MM` and `YYYY` when she only knows the month or the year. */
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
      authors: book.authors,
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

/** One author and how many of her readings were of their books. */
export type AuthorCount = { author: string; count: number };

/**
 * The authors she has read most.
 *
 * @param readings - Every finished reading.
 * @param limit - How many to give (5 by default).
 * @returns The authors with the most readings first (alphabetical on a tie).
 *   A book with two authors counts for both.
 */
export function topAuthors(
  readings: readonly FinishedReading[],
  limit = 5,
): AuthorCount[] {
  const counts = new Map<string, number>();
  for (const reading of readings) {
    for (const author of new Set(reading.authors)) {
      counts.set(author, (counts.get(author) ?? 0) + 1);
    }
  }
  return [...counts]
    .map(([author, count]) => ({ author, count }))
    .sort((a, b) => b.count - a.count || a.author.localeCompare(b.author))
    .slice(0, limit);
}

/**
 * Her favourite book: the best-rated one she has read, and the one she
 * finished last when several share the best rating. A book with no rating
 * is never the favourite.
 *
 * @param books - Her books (never the demo ones).
 * @returns The book, or `null` when she has not rated any book she read.
 */
export function favoriteBook(books: readonly Book[]): Book | null {
  let best: Book | null = null;
  for (const book of books) {
    if (book.status !== "read" || book.rating === undefined) continue;
    if (
      best === null ||
      book.rating > best.rating! ||
      (book.rating === best.rating &&
        (book.finishedAt ?? "") > (best.finishedAt ?? ""))
    ) {
      best = book;
    }
  }
  return best;
}

/** What she read in one year: how many books, and how many pages. */
export type YearTotals = {
  year: number;
  /** Finished readings in the year (a book read twice counts twice). */
  books: number;
  /** The pages of those readings, counting only the books that have a page count. */
  pages: number;
  /** How many of those readings have no page count, so are not in `pages`. */
  withoutPages: number;
};

/**
 * How many books and pages she finished in a year (the current one, by default).
 *
 * @param readings - Every finished reading.
 * @param year - The year to count, for example 2026.
 * @returns The totals. A reading counts in the year of its finish date, even when the date is
 *   only a year or a month and a year.
 */
export function yearTotals(
  readings: readonly FinishedReading[],
  year: number,
): YearTotals {
  const prefix = String(year).padStart(4, "0");
  const inYear = readings.filter((r) => r.finishedAt.slice(0, 4) === prefix);
  return {
    year,
    books: inYear.length,
    pages: inYear.reduce((sum, r) => sum + (r.pageCount ?? 0), 0),
    withoutPages: inYear.filter((r) => r.pageCount === undefined).length,
  };
}

/** A genre's share of her readings. */
export type GenreShare = { genre: string; count: number };

/**
 * How her readings split between genres, for a pie: the biggest ones and the
 * rest together.
 *
 * @param readings - Every finished reading.
 * @param limit - How many genres to give on their own (5 by default).
 * @returns The genres with the most readings first, and `others` with how many
 *   readings are in the genres left out. A book with two genres counts in both;
 *   a reading with no genre is not counted.
 */
export function genreShares(
  readings: readonly FinishedReading[],
  limit = 5,
): { genres: GenreShare[]; others: number } {
  const counts = new Map<string, number>();
  for (const reading of readings) {
    for (const genre of reading.genres)
      counts.set(genre, (counts.get(genre) ?? 0) + 1);
  }
  const sorted = [...counts]
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre));
  return {
    genres: sorted.slice(0, limit),
    others: sorted.slice(limit).reduce((sum, g) => sum + g.count, 0),
  };
}
