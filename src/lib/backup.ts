import { z } from "zod";
import { bookInputSchema, type Book, type BookInput } from "./books";
import { seriesInputSchema, type Series, type SeriesInput } from "./series";
import { toCsv } from "./csv";
import { cleanGenres } from "./genres";
import { parseGenreSetting, type GenreSetting } from "./genreCatalog";
import { positionOf, sortBooks } from "./sortBooks";

/** What a backup file says it is, so another JSON file is never mistaken for one. */
export const BACKUP_FORMAT = "cozypages-backup";

/** The version of the backup layout. A newer one than this app knows is refused, never half-read. */
export const BACKUP_VERSION = 1;

/** The columns of the CSV export, in order (earlier readings travel only in the JSON backup). The importer knows these names too, so an export can be imported back. */
export const CSV_COLUMNS = [
  "title",
  "authors",
  "isbn",
  "publisher",
  "year",
  "pages",
  "status",
  "rating",
  "genres",
  "synopsis",
  "notes",
  "coverUrl",
  "series",
  "volume",
  "started",
  "finished",
  "currentPage",
  "review",
] as const;

/** The name of a book's series: the series it is linked to, or the plain text an older book has. */
function seriesNames(
  books: readonly Book[],
  series: readonly Series[],
): (book: Book) => string | undefined {
  void books;
  const names = new Map(series.map((s) => [s.id, s.name]));
  return (book) => (book.seriesId && names.get(book.seriesId)) || book.series;
}

/** What a book keeps in a backup: everything she can edit, where it stands in her order and when it was added. */
function toBackupBook(book: Book, seriesName: string | undefined): BookInput {
  const genres = cleanGenres(book.genres ?? []);
  return {
    title: book.title,
    authors: book.authors,
    status: book.status,
    isbn: book.isbn,
    publisher: book.publisher,
    publishedYear: book.publishedYear,
    pageCount: book.pageCount,
    notes: book.notes,
    synopsis: book.synopsis,
    rating: book.rating,
    genres: genres.length > 0 ? genres : undefined,
    coverUrl: book.coverUrl,
    coverImage: book.coverImage,
    spineColor: book.spineColor,
    // The series travels by name (its id belongs to this library): restoring links it again.
    series: seriesName,
    volume: book.volume,
    startedAt: book.startedAt,
    finishedAt: book.finishedAt,
    currentPage: book.currentPage,
    review: book.review,
    previousReadings: book.previousReadings,
    position: positionOf(book),
    createdAt: book.createdAt,
  };
}

/**
 * Writes the whole library as a backup file: every field of every book
 * (covers she chose on her device included), in her own order.
 *
 * @param books - Her books (never the demo ones).
 * @param now - The current time in ms since 1970, written in the file.
 * @param series - Her series (the file keeps their names and totals).
 * @param genres - Her list of types: the ones she made and what she changed in the others (the
 *   books keep the ids, so the file keeps the ids too).
 * @returns The JSON text of the file.
 */
export function exportBackup(
  books: readonly Book[],
  now: number,
  series: readonly Series[] = [],
  genres: readonly GenreSetting[] = [],
): string {
  const nameOf = seriesNames(books, series);
  return JSON.stringify(
    {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date(now).toISOString(),
      series: series.map(({ name, totalVolumes }) => ({ name, totalVolumes })),
      genres,
      books: sortBooks(books, "custom").map((book) =>
        toBackupBook(book, nameOf(book)),
      ),
    },
    null,
    2,
  );
}

/**
 * Writes the library as a spreadsheet (CSV), in her own order. It holds the
 * facts and her words about each book, not the pictures: covers she chose on
 * her device only travel in the JSON backup.
 *
 * @param books - Her books (never the demo ones).
 * @param series - Her series (the sheet has their names).
 * @returns The CSV text, starting with a byte order mark so Excel reads the accents.
 */
export function exportCsv(
  books: readonly Book[],
  series: readonly Series[] = [],
): string {
  const nameOf = seriesNames(books, series);
  const rows = sortBooks(books, "custom").map((book) => {
    const cell: Record<(typeof CSV_COLUMNS)[number], string> = {
      title: book.title,
      authors: book.authors.join("; "),
      isbn: book.isbn ?? "",
      publisher: book.publisher ?? "",
      year: book.publishedYear?.toString() ?? "",
      pages: book.pageCount?.toString() ?? "",
      status: book.status,
      rating: book.rating?.toString() ?? "",
      genres: cleanGenres(book.genres ?? []).join("; "),
      synopsis: book.synopsis ?? "",
      notes: book.notes ?? "",
      coverUrl: book.coverUrl ?? "",
      series: nameOf(book) ?? "",
      volume: book.volume?.toString() ?? "",
      started: book.startedAt ?? "",
      finished: book.finishedAt ?? "",
      currentPage: book.currentPage?.toString() ?? "",
      review: book.review ?? "",
    };
    return CSV_COLUMNS.map((column) => cell[column]);
  });
  return `﻿${toCsv([[...CSV_COLUMNS], ...rows])}`;
}

/**
 * The name of a downloaded file, with the date, so backups sort by day.
 *
 * @param kind - `"json"` or `"csv"`.
 * @param now - The current time in ms since 1970.
 * @returns For example `cozypages-2026-12-07.json`.
 */
export function backupFileName(kind: "json" | "csv", now: number): string {
  return `cozypages-${new Date(now).toISOString().slice(0, 10)}.${kind}`;
}

/** What reading a backup file gives. */
export type BackupRead =
  | {
      ok: true;
      /** The books that are valid, in the file's order. */
      books: BookInput[];
      /** The series of the file (names and totals): they are made before the books, so the totals are kept. */
      series: SeriesInput[];
      /** Her list of types in the file (an older file has none). */
      genres: GenreSetting[];
      /** The places (1 is the first book) of the books that were not valid and are left out. */
      skipped: number[];
    }
  | { ok: false; reason: "notJson" | "notBackup" | "newer" };

/** One type of the file's list, before it is checked like a saved setting. */
const genreItemSchema = z.object({
  id: z.string(),
  name: z.unknown().optional(),
  hidden: z.unknown().optional(),
});

const envelopeSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.number().int().min(1),
  books: z.array(z.unknown()),
  series: z.array(z.unknown()).optional(),
  genres: z.array(z.unknown()).optional(),
});

/**
 * Reads a backup file. Nothing in the file is trusted: every book is checked
 * against the same rules as a book she types, and one that does not pass is
 * left out (and reported) without stopping the others.
 *
 * @param text - The text of the file.
 * @returns The books, or why the file cannot be restored.
 */
export function readBackup(text: string): BackupRead {
  let json: unknown;
  try {
    json = JSON.parse(text.replace(/^﻿/, ""));
  } catch {
    return { ok: false, reason: "notJson" };
  }
  const envelope = envelopeSchema.safeParse(json);
  if (!envelope.success) return { ok: false, reason: "notBackup" };
  if (envelope.data.version > BACKUP_VERSION) {
    return { ok: false, reason: "newer" };
  }

  const books: BookInput[] = [];
  const skipped: number[] = [];
  envelope.data.books.forEach((raw, index) => {
    const object = typeof raw === "object" && raw !== null ? raw : {};
    // Older books may hold free-text genres: they become the genre they mean.
    const genres =
      "genres" in object && Array.isArray(object.genres)
        ? cleanGenres(object.genres.filter((g) => typeof g === "string"))
        : undefined;
    const parsed = bookInputSchema.safeParse({ ...object, genres });
    if (parsed.success) books.push(parsed.data);
    else skipped.push(index + 1);
  });
  const series = (envelope.data.series ?? []).flatMap((raw) => {
    const parsed = seriesInputSchema.safeParse(raw);
    return parsed.success ? [parsed.data] : [];
  });
  const genres = (envelope.data.genres ?? []).flatMap((raw) => {
    const item = genreItemSchema.safeParse(raw);
    if (!item.success) return [];
    const { id, ...setting } = item.data;
    const parsed = parseGenreSetting(id, { ...setting, updatedAt: 0 });
    return parsed ? [parsed] : [];
  });
  return { ok: true, books, series, genres, skipped };
}
