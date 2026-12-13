import { z } from "zod";
import { BOOK_LIMITS, type Book } from "./books";
import { cleanGenres, isGenre } from "./genres";

/** The shortest share id the rules accept (the ones we make are 22 characters, 128 bits). */
export const SHARE_ID_MIN = 20;

/**
 * What a visitor may see of a wishlist book: the facts, never her rating, notes
 * or synopsis, and not the picture she took herself (it is big, and a cover
 * address is enough). Mirrors `isValidCopy` in `firestore.rules`: change both together.
 */
export const publicBookSchema = z.object({
  title: z.string().min(1).max(BOOK_LIMITS.title),
  authors: z
    .array(z.string().min(1).max(BOOK_LIMITS.author))
    .max(BOOK_LIMITS.authors),
  isbn: z
    .string()
    .regex(/^(\d{9}[\dX]|\d{13})$/)
    .optional(),
  publisher: z.string().min(1).max(BOOK_LIMITS.publisher).optional(),
  publishedYear: z
    .number()
    .int()
    .min(1)
    .max(BOOK_LIMITS.publishedYear)
    .optional(),
  pageCount: z.number().int().min(1).max(BOOK_LIMITS.pageCount).optional(),
  genres: z.array(z.string()).max(BOOK_LIMITS.genres).optional(),
  coverUrl: z
    .url({ protocol: /^https?$/ })
    .max(BOOK_LIMITS.coverUrl)
    .optional(),
  spineColor: z
    .string()
    .regex(/^#[0-9a-f]{6}$/)
    .optional(),
});
export type PublicBook = z.infer<typeof publicBookSchema>;

/** A public copy as stored: the facts and when it was last written (ms since 1970). */
export const storedCopySchema = publicBookSchema.extend({
  updatedAt: z.number().int().nonnegative(),
});

/**
 * Makes the public copy of a book.
 *
 * @param book - One of her books.
 * @returns Only what a visitor may see. Optional facts she does not have are left out.
 */
export function toPublicBook(book: Book): PublicBook {
  // A visitor only knows the names of the list: the types she made herself stay private.
  const genres = cleanGenres(book.genres ?? []).filter(isGenre);
  const copy: PublicBook = {
    title: book.title,
    authors: book.authors,
    isbn: book.isbn,
    publisher: book.publisher,
    publishedYear: book.publishedYear,
    pageCount: book.pageCount,
    genres: genres.length > 0 ? genres : undefined,
    coverUrl: book.coverUrl,
    spineColor: book.spineColor,
  };
  return Object.fromEntries(
    Object.entries(copy).filter(([, value]) => value !== undefined),
  ) as PublicBook;
}

/**
 * Makes a new share id: 128 random bits in base64url (22 characters). It is the
 * only secret of a shared wishlist, so it comes from the browser's secure random numbers.
 *
 * @returns The id.
 */
export function newShareId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

/** What has to be written so the public copies match her wishlist. */
export type CopyChanges = {
  /** Copies to write, by book id: new ones and changed ones. */
  upserts: Map<string, PublicBook>;
  /** Ids of copies to delete: their book left the wishlist or was deleted. */
  removes: string[];
};

/** Whether two copies say the same (the order of the keys does not matter). */
function sameCopy(a: PublicBook, b: PublicBook): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every(
    (key) =>
      JSON.stringify(a[key as keyof PublicBook]) ===
      JSON.stringify(b[key as keyof PublicBook]),
  );
}

/**
 * Compares what the public copies should be with what they are. Running it on
 * the copies that are really there (not on what was last written) means two
 * tabs or devices converge instead of fighting, and an interrupted sync finishes next time.
 *
 * @param books - All her books (never the demo ones).
 * @param copies - The copies that exist now, by book id.
 * @returns The copies to write and the ones to delete. Empty when they already match.
 */
export function diffCopies(
  books: readonly Book[],
  copies: ReadonlyMap<string, PublicBook>,
): CopyChanges {
  const wanted = new Map(
    books
      .filter((book) => book.status === "wishlist")
      .map((book) => [book.id, toPublicBook(book)] as const),
  );
  const upserts = new Map<string, PublicBook>();
  for (const [id, copy] of wanted) {
    const existing = copies.get(id);
    if (!existing || !sameCopy(existing, copy)) upserts.set(id, copy);
  }
  const removes = [...copies.keys()].filter((id) => !wanted.has(id));
  return { upserts, removes };
}

/**
 * Turns a public copy into a book the grid can show.
 *
 * @param id - The copy's id.
 * @param copy - The public copy.
 * @returns A wishlist book with nothing private about it.
 */
export function publicToBook(id: string, copy: PublicBook): Book {
  return { ...copy, id, status: "wishlist", createdAt: 0, updatedAt: 0 };
}
