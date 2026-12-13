import {
  bookPatchSchema,
  type Book,
  type BookInput,
  type BookPatch,
} from "./books";
import type { LookupResult } from "./bookLookup";
import { isDateBefore } from "./dateParts";
import { genreFor, genresFor } from "./genres";
import { toIsbn13 } from "./isbn";

/** What the book form holds: every field as the text she sees and types. */
export type BookFormValues = {
  title: string;
  authors: string;
  status: string;
  year: string;
  pages: string;
  isbn: string;
  publisher: string;
  genres: string;
  synopsis: string;
  rating: string;
  notes: string;
  coverUrl: string;
  /** The id of the series she chose (empty: none). */
  seriesId: string;
  /** The number in the series, as typed. */
  volume: string;
  /** `YYYY-MM-DD`, `YYYY-MM` or `YYYY`, as a date field gives it. */
  startedAt: string;
  finishedAt: string;
  currentPage: string;
  review: string;
  /** A picture from her device, as a data address (not typed: chosen with the file button). */
  coverImage: string;
};

/** The fields of the form, in the order they are shown. */
export const BOOK_FORM_FIELDS = [
  "title",
  "authors",
  "status",
  "year",
  "pages",
  "isbn",
  "publisher",
  "genres",
  "synopsis",
  "rating",
  "notes",
  "coverUrl",
  "coverImage",
  "seriesId",
  "volume",
  "startedAt",
  "finishedAt",
  "currentPage",
  "review",
] as const;
export type BookFormField = (typeof BOOK_FORM_FIELDS)[number];

/** A new book's form: everything empty, and the status "owned". */
export const EMPTY_BOOK_FORM: BookFormValues = {
  title: "",
  authors: "",
  status: "owned",
  year: "",
  pages: "",
  isbn: "",
  publisher: "",
  genres: "",
  synopsis: "",
  rating: "",
  notes: "",
  coverUrl: "",
  coverImage: "",
  seriesId: "",
  volume: "",
  startedAt: "",
  finishedAt: "",
  currentPage: "",
  review: "",
};

/**
 * Turns a book into the text of its form.
 *
 * @param book - The book to edit.
 * @returns The form values (empty text for what the book does not have).
 */
export function bookToFormValues(book: Book): BookFormValues {
  return {
    title: book.title,
    authors: book.authors.join(", "),
    status: book.status,
    year: book.publishedYear?.toString() ?? "",
    pages: book.pageCount?.toString() ?? "",
    isbn: book.isbn ?? "",
    publisher: book.publisher ?? "",
    // Old free text is turned into the genre of the list it means; what means none is left out.
    genres: (book.genres ?? [])
      .map(genreFor)
      .filter((genre) => genre !== null)
      .join(","),
    synopsis: book.synopsis ?? "",
    rating: book.rating?.toString() ?? "",
    notes: book.notes ?? "",
    coverUrl: book.coverUrl ?? "",
    coverImage: book.coverImage ?? "",
    seriesId: book.seriesId ?? "",
    volume: book.volume?.toString() ?? "",
    startedAt: book.startedAt ?? "",
    finishedAt: book.finishedAt ?? "",
    currentPage: book.currentPage?.toString() ?? "",
    review: book.review ?? "",
  };
}

/** Splits a comma-separated list, dropping empty items and repeats. */
function splitList(text: string): string[] {
  const items = text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return [...new Set(items)];
}

/** A number typed by hand: empty is "nothing", anything that is not a number stays invalid (NaN). */
function numberOrUndefined(text: string): number | undefined {
  const trimmed = text.trim();
  return trimmed === ""
    ? undefined
    : /^\d+$/.test(trimmed)
      ? Number(trimmed)
      : NaN;
}

/** Empty text means "no value" (so the field is left out, or removed when editing). */
function textOrUndefined(text: string): string | undefined {
  return text.trim() === "" ? undefined : text;
}

/**
 * Checks the form and turns it into the data of a book.
 *
 * @param values - What is in the form.
 * @returns `{ ok: true, value }` with every field (a field left empty is
 *   `undefined`, which removes it when editing and leaves it out when adding),
 *   or `{ ok: false, errors }` with the fields that are not valid.
 */
export function parseBookForm(
  values: BookFormValues,
):
  | { ok: true; value: BookPatch }
  | { ok: false; errors: Partial<Record<BookFormField, true>> } {
  const candidate = {
    title: values.title,
    authors: splitList(values.authors),
    status: values.status,
    publishedYear: numberOrUndefined(values.year),
    pageCount: numberOrUndefined(values.pages),
    // ISBNs are often typed with hyphens or spaces, and as ISBN-10: it is saved as an ISBN-13.
    // One with a wrong check digit is refused (the text "invalid" cannot pass the schema).
    isbn: textOrUndefined(
      values.isbn.trim() === "" ? "" : (toIsbn13(values.isbn) ?? "invalid"),
    ),
    publisher: textOrUndefined(values.publisher),
    genres: values.genres.trim() === "" ? undefined : splitList(values.genres),
    synopsis: textOrUndefined(values.synopsis),
    rating: numberOrUndefined(values.rating),
    notes: textOrUndefined(values.notes),
    coverUrl: textOrUndefined(values.coverUrl),
    coverImage: textOrUndefined(values.coverImage),
    seriesId: textOrUndefined(values.seriesId),
    // The series name as plain text is an old way of writing it: saving moves the book to the real series.
    series: undefined,
    volume: numberOrUndefined(values.volume),
    startedAt: textOrUndefined(values.startedAt),
    finishedAt: textOrUndefined(values.finishedAt),
    currentPage: numberOrUndefined(values.currentPage),
    review: textOrUndefined(values.review),
  };
  const parsed = bookPatchSchema.safeParse(candidate);
  if (!parsed.success) {
    const names: Record<string, BookFormField> = {
      publishedYear: "year",
      pageCount: "pages",
    };
    const errors: Partial<Record<BookFormField, true>> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      const field = names[key] ?? BOOK_FORM_FIELDS.find((f) => f === key);
      if (field) errors[field] = true;
    }
    return { ok: false, errors };
  }
  // A reading cannot end before it starts (compared at the precision both dates have).
  if (
    candidate.startedAt !== undefined &&
    candidate.finishedAt !== undefined &&
    isDateBefore(candidate.finishedAt, candidate.startedAt)
  ) {
    return { ok: false, errors: { finishedAt: true } };
  }
  // Zod drops the keys that are undefined: put them back, so editing removes those fields.
  return { ok: true, value: { ...candidate, ...parsed.data } as BookPatch };
}

/**
 * Turns what a lookup found into form text.
 *
 * @param result - What the lookup by ISBN found.
 * @returns The fields it can fill: the ISBN, title, authors, publisher, year, pages, genres and the first cover.
 */
export function lookupToFormValues(
  result: LookupResult,
): Partial<BookFormValues> {
  return {
    isbn: result.isbn,
    title: result.title,
    authors: result.authors.join(", "),
    publisher: result.publisher ?? "",
    year: result.publishedYear?.toString() ?? "",
    pages: result.pageCount?.toString() ?? "",
    genres: genresFor(result.genres ?? []).join(","),
    coverUrl: result.covers[0]?.url ?? "",
  };
}

/**
 * Turns what a lookup found into a book to save, with the wishlist status:
 * for a book she wants and does not have yet.
 *
 * @param result - What the search found.
 * @returns The book. Only what the search knows is set (an empty ISBN is left out).
 */
export function lookupToWishlistBook(result: LookupResult): BookInput {
  const genres = genresFor(result.genres ?? []);
  return {
    title: result.title,
    authors: result.authors,
    status: "wishlist",
    isbn: result.isbn || undefined,
    publisher: result.publisher,
    publishedYear: result.publishedYear,
    pageCount: result.pageCount,
    genres: genres.length > 0 ? genres : undefined,
    coverUrl: result.covers[0]?.url,
  };
}

/**
 * Puts new text in the form's empty fields only: whatever she already typed
 * (or chose, like the status) is never overwritten.
 *
 * @param current - What is in the form now.
 * @param found - The text to add, for example from `lookupToFormValues`.
 * @returns The form values with the empty fields filled in. The status is never touched.
 */
export function fillEmpty(
  current: BookFormValues,
  found: Partial<BookFormValues>,
): BookFormValues {
  const next = { ...current };
  for (const field of BOOK_FORM_FIELDS) {
    // What she chose or rated, and her own picture, are never replaced.
    if (field === "status" || field === "rating" || field === "coverImage")
      continue;
    const value = found[field];
    if (value !== undefined && value !== "" && current[field].trim() === "") {
      next[field] = value;
    }
  }
  return next;
}
