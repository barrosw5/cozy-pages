import { bookPatchSchema, type Book, type BookPatch } from "./books";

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
    genres: (book.genres ?? []).join(", "),
    synopsis: book.synopsis ?? "",
    rating: book.rating?.toString() ?? "",
    notes: book.notes ?? "",
    coverUrl: book.coverUrl ?? "",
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
    // ISBNs are often typed with hyphens or spaces: keep only the digits (and a final X).
    isbn: textOrUndefined(values.isbn.replace(/[\s-]/g, "").toUpperCase()),
    publisher: textOrUndefined(values.publisher),
    genres: values.genres.trim() === "" ? undefined : splitList(values.genres),
    synopsis: textOrUndefined(values.synopsis),
    rating: numberOrUndefined(values.rating),
    notes: textOrUndefined(values.notes),
    coverUrl: textOrUndefined(values.coverUrl),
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
  // Zod drops the keys that are undefined: put them back, so editing removes those fields.
  return { ok: true, value: { ...candidate, ...parsed.data } as BookPatch };
}
