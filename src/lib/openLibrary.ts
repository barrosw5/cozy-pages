import { z } from "zod";
import { toHttps, yearFrom, type LookupResult } from "./bookLookup";

const entrySchema = z.object({
  title: z.string(),
  authors: z.array(z.object({ name: z.string() })).optional(),
  publishers: z.array(z.object({ name: z.string() })).optional(),
  publish_date: z.string().optional(),
  number_of_pages: z.number().optional(),
  cover: z
    .object({ large: z.string().optional(), medium: z.string().optional() })
    .optional(),
});

/**
 * Reads an Open Library "api/books" answer for one ISBN.
 *
 * @param isbn - The ISBN-13 that was asked for.
 * @param json - The answer, which is not trusted.
 * @returns What Open Library says, or `null` if it has no usable entry.
 */
export function parseOpenLibrary(
  isbn: string,
  json: unknown,
): LookupResult | null {
  const entry = z.record(z.string(), z.unknown()).safeParse(json);
  if (!entry.success) return null;
  const value = entrySchema.safeParse(entry.data[`ISBN:${isbn}`]);
  if (!value.success) return null;
  const book = value.data;
  const title = book.title.trim();
  if (!title) return null;
  const cover = book.cover?.large ?? book.cover?.medium;
  const pages =
    book.number_of_pages &&
    Number.isInteger(book.number_of_pages) &&
    book.number_of_pages > 0
      ? book.number_of_pages
      : undefined;
  return {
    isbn,
    title,
    authors: (book.authors ?? []).map((a) => a.name.trim()).filter(Boolean),
    publisher: book.publishers?.[0]?.name.trim() || undefined,
    publishedYear: yearFrom(book.publish_date),
    pageCount: pages,
    covers: cover ? [{ source: "openlibrary", url: toHttps(cover) }] : [],
  };
}

/**
 * Asks Open Library about an ISBN (no key needed).
 *
 * @param isbn - The ISBN-13.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The result, or `null` if Open Library has nothing.
 * @throws Error if Open Library cannot be reached.
 */
export async function lookupOpenLibrary(
  isbn: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LookupResult | null> {
  const url = new URL("https://openlibrary.org/api/books");
  url.searchParams.set("bibkeys", `ISBN:${isbn}`);
  url.searchParams.set("format", "json");
  url.searchParams.set("jscmd", "data");
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Open Library answered ${response.status}`);
  return parseOpenLibrary(isbn, await response.json());
}
