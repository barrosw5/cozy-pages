import type { Book, BookPatch, BookStatus, Reading } from "./books";

/**
 * Today as `YYYY-MM-DD`, in the person's own time zone (a day is the day on her calendar).
 *
 * @param now - The moment (the current one by default).
 * @returns For example `2026-12-07`.
 */
export function todayIso(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/**
 * What to change when she moves a book to another status from a card: the
 * status, and the dates that go with it. Starting to read fills in the day it
 * started and finishing fills in the day it ended, but only when they are empty
 * (what she wrote is never replaced). Leaving "read" for "reading" or another
 * status keeps the dates, so nothing she recorded is lost.
 *
 * @param book - The book.
 * @param status - The new status.
 * @param today - Today as `YYYY-MM-DD`.
 * @returns The patch to save.
 */
export function statusChangePatch(
  book: Pick<Book, "startedAt" | "finishedAt">,
  status: BookStatus,
  today: string,
): BookPatch {
  const patch: BookPatch = { status };
  if (status === "reading" && !book.startedAt) patch.startedAt = today;
  if (status === "read") {
    if (!book.finishedAt) patch.finishedAt = today;
  }
  return patch;
}

/**
 * Starts reading a book again. The reading she has (if it has any dates, a
 * rating or a review) joins the earlier ones, and a new one begins today.
 *
 * @param book - The book.
 * @param today - Today as `YYYY-MM-DD`.
 * @returns The patch to save: the new reading is "reading", with nothing carried over
 *   from the last one but her notes, which stay (they are about the book).
 */
export function rereadPatch(book: Book, today: string): BookPatch {
  const last: Reading = {
    startedAt: book.startedAt,
    finishedAt: book.finishedAt,
    rating: book.rating,
    review: book.review,
  };
  const kept = Object.values(last).some((value) => value !== undefined)
    ? [...(book.previousReadings ?? []), withoutUndefined(last)]
    : (book.previousReadings ?? []);
  return {
    status: "reading",
    startedAt: today,
    finishedAt: undefined,
    currentPage: undefined,
    rating: undefined,
    review: undefined,
    previousReadings: kept.length > 0 ? kept : undefined,
  };
}

function withoutUndefined(reading: Reading): Reading {
  return Object.fromEntries(
    Object.entries(reading).filter(([, value]) => value !== undefined),
  ) as Reading;
}

/**
 * How far into the book she is.
 *
 * @param book - The book.
 * @returns A whole percentage from 1 to 100, or `null` when the current page or the number of pages is not known.
 */
export function progressPercent(
  book: Pick<Book, "currentPage" | "pageCount">,
): number | null {
  if (!book.currentPage || !book.pageCount) return null;
  return Math.min(
    100,
    Math.max(1, Math.round((book.currentPage / book.pageCount) * 100)),
  );
}

/**
 * Writes a reading date for the page's language, as precise as it is: a day ("10 Feb 2026"),
 * a month ("Feb 2026") or a year ("2026"). It is read as the calendar date it is, in UTC, so it
 * never shifts with the time zone.
 *
 * @param iso - A date as `YYYY-MM-DD`, `YYYY-MM` or `YYYY`.
 * @param locale - The language (`pt` or `en`).
 * @returns The date, written with `Intl`.
 */
export function formatDay(iso: string, locale: string): string {
  const [year, month, day] = iso.split("-").map(Number) as [
    number,
    number?,
    number?,
  ];
  return new Intl.DateTimeFormat(locale, {
    day: day ? "numeric" : undefined,
    month: month ? "short" : undefined,
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1)));
}
