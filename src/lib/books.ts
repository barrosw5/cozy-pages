import { z } from "zod";
import { genreIdSchema } from "./genres";

/** Where a book is in the person's life: wanted, owned, being read, or finished. */
export const bookStatusSchema = z.enum([
  "wishlist",
  "owned",
  "reading",
  "read",
]);
export type BookStatus = z.infer<typeof bookStatusSchema>;

/** The status a new book gets when none is given. */
export const DEFAULT_BOOK_STATUS: BookStatus = "owned";

/** Limits shared with `firestore.rules`: change both together. */
export const BOOK_LIMITS = {
  title: 300,
  author: 200,
  authors: 20,
  publisher: 200,
  notes: 5000,
  synopsis: 5000,
  rating: 5,
  coverUrl: 2000,
  coverImage: 200_000,
  genre: 60,
  genres: 10,
  pageCount: 100000,
  publishedYear: 9999,
  review: 5000,
  series: 200,
  volume: 999,
  /** How many earlier readings of a book are kept. */
  readings: 50,
} as const;

/**
 * A reading date, as precise as she knows it: a year (`YYYY`), a month (`YYYY-MM`) or a day
 * (`YYYY-MM-DD`). Kept as text, so it never shifts by a day with the time zone, and so the
 * dates sort as text. Each part given must exist (no month 13, no 30 February).
 */
export const dateSchema = z
  .string()
  .regex(/^\d{4}(-\d{2}(-\d{2})?)?$/)
  .refine((text) => {
    const [year, month = 1, day = 1] = text.split("-").map(Number) as [
      number,
      number?,
      number?,
    ];
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      year >= 1 &&
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  });

/**
 * One earlier reading of a book (she read it again later): when it started and
 * ended, how she rated it and what she thought. The rules only check that the
 * list is a list of at most `BOOK_LIMITS.readings`; each reading is checked here.
 */
export const readingSchema = z.object({
  startedAt: dateSchema.optional(),
  finishedAt: dateSchema.optional(),
  rating: z.number().int().min(1).max(BOOK_LIMITS.rating).optional(),
  review: z.string().trim().min(1).max(BOOK_LIMITS.review).optional(),
});
export type Reading = z.infer<typeof readingSchema>;

/** The fields a person can edit. Only `title` is required. */
const bookFields = {
  title: z.string().trim().min(1).max(BOOK_LIMITS.title),
  authors: z
    .array(z.string().trim().min(1).max(BOOK_LIMITS.author))
    .max(BOOK_LIMITS.authors),
  status: bookStatusSchema,
  // Digits only: 10 digits (the last may be X) or 13 digits.
  isbn: z
    .string()
    .trim()
    .regex(/^(\d{9}[\dX]|\d{13})$/)
    .optional(),
  publisher: z.string().trim().min(1).max(BOOK_LIMITS.publisher).optional(),
  publishedYear: z
    .number()
    .int()
    .min(1)
    .max(BOOK_LIMITS.publishedYear)
    .optional(),
  pageCount: z.number().int().min(1).max(BOOK_LIMITS.pageCount).optional(),
  notes: z.string().trim().min(1).max(BOOK_LIMITS.notes).optional(),
  // Her own words about the book. Text from Google Books is not stored here (shown, not copied: roadmap step 8).
  synopsis: z.string().trim().min(1).max(BOOK_LIMITS.synopsis).optional(),
  // Her rating, from 1 to 5 stars. No rating means she has not rated it.
  rating: z.number().int().min(1).max(BOOK_LIMITS.rating).optional(),
  // The series it belongs to and its number in it (the number is shown at the foot of the spine).
  // The series it belongs to (see `series.ts`). `series` is only the name as plain text: older books and
  // imports have it, and the app turns it into a link to a series by itself, then removes it.
  seriesId: z.string().min(1).max(64).optional(),
  series: z.string().trim().min(1).max(BOOK_LIMITS.series).optional(),
  volume: z.number().int().min(1).max(BOOK_LIMITS.volume).optional(),
  // The reading in progress, or the latest one: when it started and ended, the page she is on and what she thought.
  startedAt: dateSchema.optional(),
  finishedAt: dateSchema.optional(),
  currentPage: z.number().int().min(1).max(BOOK_LIMITS.pageCount).optional(),
  review: z.string().trim().min(1).max(BOOK_LIMITS.review).optional(),
  // Earlier readings, oldest first: the book was read again after them.
  previousReadings: z.array(readingSchema).max(BOOK_LIMITS.readings).optional(),
  // Where the book stands in her own order (smaller first). Without it, the book sorts by when it was added.
  position: z.number().finite().optional(),
  // Chosen from a list (a dropdown), so one genre is never written two ways: the list in `genres.ts`
  // and the types she made herself (`genreCatalog.ts`).
  genres: z.array(genreIdSchema).max(BOOK_LIMITS.genres).optional(),
  // The cover image, and the colour taken from it once (so the spine is right even offline).
  coverUrl: z
    .url({ protocol: /^https?$/ })
    .max(BOOK_LIMITS.coverUrl)
    .optional(),
  // A cover she chose from her own device: a small picture kept inside the book (a data address),
  // so it needs no other service and works offline. It wins over `coverUrl`.
  coverImage: z
    .string()
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/)
    .max(BOOK_LIMITS.coverImage)
    .optional(),
  spineColor: z
    .string()
    .regex(/^#[0-9a-f]{6}$/)
    .optional(),
};

/** What it takes to add a book: just a title. Authors default to none, the status to "owned". */
export const bookInputSchema = z.object({
  ...bookFields,
  authors: bookFields.authors.default([]),
  status: bookFields.status.default(DEFAULT_BOOK_STATUS),
  // Only a restore gives it (a backup keeps when each book was added); a new book gets the current time.
  createdAt: z.number().int().nonnegative().optional(),
});
export type BookInput = z.input<typeof bookInputSchema>;

/**
 * A change to a book: any of its fields. An optional field set to `undefined`
 * is removed from the book. No defaults here, so a patch never overwrites
 * a field the person did not touch.
 */
export const bookPatchSchema = z.object(bookFields).partial();
export type BookPatch = z.input<typeof bookPatchSchema>;

/** A book as saved in the database: its fields and two timestamps (ms since 1970). */
export const storedBookSchema = z.object({
  ...bookFields,
  // Read leniently: a book saved before the list existed may hold free text, and it must still open.
  genres: z
    .array(z.string().trim().min(1).max(BOOK_LIMITS.genre))
    .max(BOOK_LIMITS.genres)
    .optional(),
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
});
export type StoredBook = z.infer<typeof storedBookSchema>;

/** A book as the app uses it: the saved data plus its id. */
export const bookSchema = storedBookSchema.extend({ id: z.string().min(1) });
export type Book = z.infer<typeof bookSchema>;

/**
 * Checks a document that came from the database and adds its id.
 *
 * @param id - The document id.
 * @param data - The document data, which is not trusted.
 * @returns The book, or `null` if the data does not match the schema (so one
 *   damaged document never breaks the whole list).
 */
export function parseBook(id: string, data: unknown): Book | null {
  const parsed = bookSchema.safeParse({
    ...(typeof data === "object" && data !== null ? data : {}),
    id,
  });
  return parsed.success ? parsed.data : null;
}

/**
 * Builds the data to save for a new book.
 *
 * @param input - What the person typed.
 * @param now - The current time in ms since 1970.
 * @returns The data, with no `undefined` values (Firestore refuses them).
 * @throws ZodError if the input is not a valid book (for example, no title).
 */
export function toNewStoredBook(input: BookInput, now: number): StoredBook {
  const parsed = bookInputSchema.parse(input);
  return stripUndefined({
    ...parsed,
    createdAt: parsed.createdAt ?? now,
    updatedAt: now,
  });
}

/**
 * Validates a change to a book.
 *
 * @param patch - The fields to change.
 * @returns The validated fields. A field set to `undefined` stays in the
 *   result, so the repository knows to remove it.
 * @throws ZodError if a field is not valid.
 */
export function parseBookPatch(patch: BookPatch): BookPatch {
  const parsed = bookPatchSchema.parse(patch);
  // Zod drops keys that are present but undefined: put the known ones back.
  const removed = Object.keys(bookFields).filter(
    (key) => key in patch && patch[key as keyof BookPatch] === undefined,
  );
  return {
    ...parsed,
    ...Object.fromEntries(removed.map((key) => [key, undefined])),
  };
}

/** Returns a copy of the object without its `undefined` values. */
function stripUndefined<T extends object>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined),
  ) as T;
}
