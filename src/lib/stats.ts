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

/**
 * The year she read the most in.
 *
 * @param readings - Every finished reading.
 * @returns The year and how many readings it has (the latest year on a tie),
 *   or `null` when there are none.
 */
export function yearMostRead(
  readings: readonly FinishedReading[],
): { year: number; count: number } | null {
  const counts = new Map<number, number>();
  for (const reading of readings) {
    const year = Number(reading.finishedAt.slice(0, 4));
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  let best: { year: number; count: number } | null = null;
  for (const [year, count] of counts) {
    if (
      !best ||
      count > best.count ||
      (count === best.count && year > best.year)
    )
      best = { year, count };
  }
  return best;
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

/**
 * The days of a month she finished a book on.
 *
 * @param readings - Every finished reading.
 * @param year - The year, for example 2026.
 * @param month - The month, from 0 (January) to 11.
 * @returns The days of the month (1 to 31), each once, in order.
 */
export function finishDays(
  readings: readonly FinishedReading[],
  year: number,
  month: number,
): number[] {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  return [
    ...new Set(
      readings
        .filter((reading) => reading.finishedAt.startsWith(prefix))
        .map((reading) => Number(reading.finishedAt.slice(8, 10))),
    ),
  ].sort((a, b) => a - b);
}
