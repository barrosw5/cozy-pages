import { z } from "zod";
import { toHttps, yearFrom, type LookupResult } from "./bookLookup";
import { toIsbn13 } from "./isbn";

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

const searchSchema = z.object({
  docs: z.array(z.unknown()).default([]),
});
const docSchema = z.object({
  title: z.string(),
  author_name: z.array(z.string()).optional(),
  cover_i: z.number().int().positive().optional(),
  first_publish_year: z.number().int().optional(),
  isbn: z.array(z.string()).optional(),
});

/**
 * Reads an Open Library "search.json" answer.
 *
 * @param json - The answer, which is not trusted.
 * @returns Every usable entry, best first (their `isbn` is empty: the search did not ask for one).
 */
export function parseOpenLibrarySearch(json: unknown): LookupResult[] {
  const answer = searchSchema.safeParse(json);
  if (!answer.success) return [];
  return answer.data.docs.flatMap((raw) => {
    const doc = docSchema.safeParse(raw);
    if (!doc.success || !doc.data.title.trim()) return [];
    const { title, author_name, cover_i, first_publish_year, isbn } = doc.data;
    return [
      {
        // An entry lists many ISBNs (every edition): the first valid one is enough to fill the form.
        isbn: (isbn ?? []).map(toIsbn13).find((value) => value !== null) ?? "",
        title: title.trim(),
        authors: (author_name ?? []).map((a) => a.trim()).filter(Boolean),
        publishedYear: first_publish_year,
        covers: cover_i
          ? [
              {
                source: "openlibrary" as const,
                url: `https://covers.openlibrary.org/b/id/${cover_i}-L.jpg`,
              },
            ]
          : [],
      },
    ];
  });
}

/**
 * Searches Open Library by title and author (no key needed).
 *
 * @param title - The title.
 * @param author - The first author, if known.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The entries found, best first.
 * @throws Error if Open Library cannot be reached.
 */
export async function searchOpenLibrary(
  title: string,
  author: string | undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<LookupResult[]> {
  const url = new URL("https://openlibrary.org/search.json");
  url.searchParams.set("title", title);
  if (author) url.searchParams.set("author", author);
  url.searchParams.set("limit", "5");
  url.searchParams.set(
    "fields",
    "title,author_name,cover_i,first_publish_year",
  );
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Open Library answered ${response.status}`);
  return parseOpenLibrarySearch(await response.json());
}

/**
 * Searches Open Library for words (a title, a title and an author, a few words of either).
 *
 * @param text - What was typed.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns Up to eight entries, best first. Their ISBN is empty when the entry lists none.
 * @throws Error if Open Library cannot be reached.
 */
export async function queryOpenLibrary(
  text: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LookupResult[]> {
  const url = new URL("https://openlibrary.org/search.json");
  url.searchParams.set("q", text);
  url.searchParams.set("limit", "8");
  url.searchParams.set(
    "fields",
    "title,author_name,cover_i,first_publish_year,isbn",
  );
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Open Library answered ${response.status}`);
  return parseOpenLibrarySearch(await response.json());
}
