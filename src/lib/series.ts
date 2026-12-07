import { z } from "zod";
import { normalizeText } from "./filterBooks";
import type { Book } from "./books";

/** Limits shared with `firestore.rules`: change both together. */
export const SERIES_LIMITS = { name: 200, totalVolumes: 999 } as const;

/** What she writes about a series: its name and, if she knows it, how many volumes it has. */
export const seriesInputSchema = z.object({
  name: z.string().trim().min(1).max(SERIES_LIMITS.name),
  totalVolumes: z
    .number()
    .int()
    .min(1)
    .max(SERIES_LIMITS.totalVolumes)
    .optional(),
});
export type SeriesInput = z.input<typeof seriesInputSchema>;

/** A series as saved, with its two timestamps (ms since 1970). */
export const storedSeriesSchema = seriesInputSchema.extend({
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
});
export type StoredSeries = z.infer<typeof storedSeriesSchema>;

/** A series as the app uses it: the saved data plus its id. */
export type Series = StoredSeries & { id: string };

/**
 * The id of the series with a name. It comes from the name (ignoring accents and
 * capitals), so the same name is always the same series: two tabs, or an import and her own
 * typing, can never make "Haikyuu!!" twice.
 *
 * @param name - The series name.
 * @returns A short id, safe to use as a document id (`s` and 16 hex digits).
 */
export function seriesIdFor(name: string): string {
  const text = normalizeText(name).replace(/\s+/g, " ");
  // Two 32-bit FNV-1a hashes with different starting points: 64 bits, so a clash is not a worry.
  const hash = (seed: number) => {
    let value = seed;
    for (const char of text) {
      value ^= char.codePointAt(0)!;
      value = Math.imul(value, 16777619) >>> 0;
    }
    return value.toString(16).padStart(8, "0");
  };
  return `s${hash(2166136261)}${hash(3266489917)}`;
}

/** Reads a document from the database as a series, or `null` when it is not one (so one bad document never breaks the list). */
export function parseSeries(id: string, data: unknown): Series | null {
  const parsed = storedSeriesSchema.safeParse(data);
  return parsed.success ? { ...parsed.data, id } : null;
}

/** What she has of a series. */
export type SeriesProgress = {
  /** The volume numbers she has, once each, in order. */
  owned: number[];
  /** The volumes she does not have: up to the total when it is known, otherwise those missing between her first and her last. */
  missing: number[];
  /** The total, when she told us. */
  total: number | undefined;
  /** Whether she has every volume (needs the total). */
  complete: boolean;
};

/**
 * Works out which volumes of a series she has and which she lacks. Wishlist
 * books do not count as "had": she wants them, she does not own them yet.
 *
 * @param series - The series.
 * @param books - All her books.
 * @returns What she has, what is missing and whether the series is complete.
 */
export function seriesProgress(
  series: Pick<Series, "id" | "totalVolumes">,
  books: readonly Book[],
): SeriesProgress {
  const owned = [
    ...new Set(
      books
        .filter(
          (book) =>
            book.seriesId === series.id &&
            book.volume !== undefined &&
            book.status !== "wishlist",
        )
        .map((book) => book.volume!),
    ),
  ].sort((a, b) => a - b);
  const total = series.totalVolumes;
  const last = total ?? owned.at(-1) ?? 0;
  const first = total === undefined ? (owned[0] ?? 1) : 1;
  const have = new Set(owned);
  const missing: number[] = [];
  for (let n = first; n <= last; n++) if (!have.has(n)) missing.push(n);
  return {
    owned,
    missing,
    total,
    complete: total !== undefined && missing.length === 0,
  };
}

/**
 * Writes a list of numbers as short ranges ("13–15, 20").
 *
 * @param numbers - Whole numbers in ascending order.
 * @returns For example `[1,2,3,7]` gives `"1–3, 7"`.
 */
export function formatRanges(numbers: readonly number[]): string {
  const parts: string[] = [];
  let i = 0;
  while (i < numbers.length) {
    let j = i;
    while (j + 1 < numbers.length && numbers[j + 1] === numbers[j]! + 1) j++;
    parts.push(j > i + 0 ? `${numbers[i]}–${numbers[j]}` : String(numbers[i]));
    i = j + 1;
  }
  return parts.join(", ");
}

/** What has to be written so every book with a series name is linked to a series. */
export type SeriesMigration = {
  /** Series to create (their ids come from their names). */
  create: { id: string; name: string }[];
  /** Books to link: the book, and the series it joins. Their old text name is removed. */
  link: { bookId: string; seriesId: string }[];
};

/**
 * Finds the books that still have their series as plain text (written before series were their
 * own thing, or by an import) and works out how to link them. It is safe to run again: once
 * they are linked, there is nothing left to do.
 *
 * @param books - All her books.
 * @param existing - The series she has.
 * @returns The series to create and the books to link; both empty when nothing is left.
 */
export function planSeriesMigration(
  books: readonly Book[],
  existing: readonly Series[],
): SeriesMigration {
  const known = new Set(existing.map((s) => s.id));
  const create = new Map<string, string>();
  const link: SeriesMigration["link"] = [];
  for (const book of books) {
    if (book.seriesId !== undefined || !book.series?.trim()) continue;
    const id = seriesIdFor(book.series);
    if (!known.has(id) && !create.has(id)) create.set(id, book.series.trim());
    link.push({ bookId: book.id, seriesId: id });
  }
  return {
    create: [...create].map(([id, name]) => ({ id, name })),
    link,
  };
}
