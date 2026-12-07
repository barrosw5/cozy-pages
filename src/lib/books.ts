import { z } from "zod";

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
  genre: 60,
  genres: 10,
  pageCount: 100000,
  publishedYear: 9999,
} as const;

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
  // Where the book stands in her own order (smaller first). Without it, the book sorts by when it was added.
  position: z.number().finite().optional(),
  genres: z
    .array(z.string().trim().min(1).max(BOOK_LIMITS.genre))
    .max(BOOK_LIMITS.genres)
    .optional(),
  // The cover image, and the colour taken from it once (so the spine is right even offline).
  coverUrl: z
    .url({ protocol: /^https?$/ })
    .max(BOOK_LIMITS.coverUrl)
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
  return stripUndefined({
    ...bookInputSchema.parse(input),
    createdAt: now,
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

/**
 * Reads a page count typed by hand.
 *
 * @param text - What the person typed. Empty (or only spaces) means "no page count".
 * @returns `{ ok: true, value }` with the number (or `undefined` for empty), or
 *   `{ ok: false }` when it is not a whole number from 1 to 100000.
 */
export function parsePageCount(
  text: string,
): { ok: true; value: number | undefined } | { ok: false } {
  const trimmed = text.trim();
  if (trimmed === "") return { ok: true, value: undefined };
  if (!/^\d+$/.test(trimmed)) return { ok: false };
  const parsed = bookPatchSchema.shape.pageCount.safeParse(Number(trimmed));
  return parsed.success ? { ok: true, value: parsed.data } : { ok: false };
}
