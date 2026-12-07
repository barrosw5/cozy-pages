import { z } from "zod";
import { toHttps, yearFrom, type LookupResult } from "./bookLookup";
import { toIsbn13 } from "./isbn";

/** The part of a Google Books volume that we read (everything else is ignored). */
const volumeSchema = z.object({
  volumeInfo: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    authors: z.array(z.string()).optional(),
    publisher: z.string().optional(),
    publishedDate: z.string().optional(),
    pageCount: z.number().optional(),
    categories: z.array(z.string()).optional(),
    industryIdentifiers: z
      .array(z.object({ type: z.string(), identifier: z.string() }))
      .optional(),
    imageLinks: z
      .object({
        thumbnail: z.string().optional(),
        smallThumbnail: z.string().optional(),
      })
      .optional(),
  }),
});

const responseSchema = z.object({
  items: z.array(z.unknown()).optional(),
});

/** The first valid ISBN a volume lists (as an ISBN-13), or an empty text. */
function isbnOf(item: unknown): string {
  const volume = volumeSchema.safeParse(item);
  if (!volume.success) return "";
  for (const { identifier } of volume.data.volumeInfo.industryIdentifiers ??
    []) {
    const isbn = toIsbn13(identifier);
    if (isbn) return isbn;
  }
  return "";
}

/** Turns one volume of an answer into a result, or `null` if it is not usable. */
function toResult(isbn: string, item: unknown): LookupResult | null {
  const volume = volumeSchema.safeParse(item);
  if (!volume.success) return null;
  const info = volume.data.volumeInfo;
  const title = info.title.trim();
  if (!title) return null;
  const thumbnail =
    info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail;
  const pageCount =
    info.pageCount && Number.isInteger(info.pageCount) && info.pageCount > 0
      ? info.pageCount
      : undefined;
  return {
    isbn,
    title,
    authors: (info.authors ?? []).map((a) => a.trim()).filter(Boolean),
    publisher: info.publisher?.trim() || undefined,
    publishedYear: yearFrom(info.publishedDate),
    pageCount,
    genres: info.categories?.length ? info.categories.slice(0, 5) : undefined,
    covers: thumbnail
      ? // Without the page curl at the edge, and a little bigger than the default thumbnail.
        [
          {
            source: "google",
            url: toHttps(thumbnail)
              .replace("&edge=curl", "")
              .replace("zoom=1", "zoom=2"),
          },
        ]
      : [],
  };
}

/**
 * Reads a Google Books "volumes" answer for one ISBN.
 *
 * @param isbn - The ISBN that was asked for (ISBN-13).
 * @param json - The answer from Google, which is not trusted.
 * @returns What the first volume says, or `null` if there is no volume or it is not usable.
 */
export function parseGoogleBooks(
  isbn: string,
  json: unknown,
): LookupResult | null {
  const response = responseSchema.safeParse(json);
  if (!response.success) return null;
  for (const item of response.data.items ?? []) {
    const result = toResult(isbn, item);
    if (result) return result;
  }
  return null;
}

/**
 * Asks Google Books about an ISBN.
 *
 * @param isbn - The ISBN-13.
 * @param key - The Google Books API key (server only).
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The result, or `null` if Google has no usable volume.
 * @throws Error if Google cannot be reached or refuses the key or the quota.
 */
export async function lookupGoogleBooks(
  isbn: string,
  key: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LookupResult | null> {
  const url = new URL("https://www.googleapis.com/books/v1/volumes");
  url.searchParams.set("q", `isbn:${isbn}`);
  url.searchParams.set("maxResults", "1");
  url.searchParams.set("key", key);
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Google Books answered ${response.status}`);
  return parseGoogleBooks(isbn, await response.json());
}

/**
 * Reads a Google Books "volumes" answer to a search by title and author.
 *
 * @param json - The answer from Google, which is not trusted.
 * @returns Every usable volume, best first (their `isbn` is empty: the search did not ask for one).
 */
export function parseGoogleSearch(json: unknown): LookupResult[] {
  const response = responseSchema.safeParse(json);
  if (!response.success) return [];
  return (response.data.items ?? []).flatMap((item) => {
    const result = toResult(isbnOf(item), item);
    return result ? [result] : [];
  });
}

/**
 * Searches Google Books for words (a title, a title and an author, a few words of either).
 *
 * @param text - What was typed.
 * @param key - The Google Books API key (server only).
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns Up to eight volumes, best first. Their ISBN is empty when the volume lists none.
 * @throws Error if Google cannot be reached or refuses the key or the quota.
 */
export async function queryGoogleBooks(
  text: string,
  key: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LookupResult[]> {
  const url = new URL("https://www.googleapis.com/books/v1/volumes");
  url.searchParams.set("q", text);
  url.searchParams.set("maxResults", "8");
  url.searchParams.set("printType", "books");
  url.searchParams.set("key", key);
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Google Books answered ${response.status}`);
  return parseGoogleSearch(await response.json());
}

/**
 * Searches Google Books by title and author.
 *
 * @param title - The title.
 * @param author - The first author, if known.
 * @param key - The Google Books API key (server only).
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The volumes found, best first.
 * @throws Error if Google cannot be reached or refuses the key or the quota.
 */
export async function searchGoogleBooks(
  title: string,
  author: string | undefined,
  key: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LookupResult[]> {
  const url = new URL("https://www.googleapis.com/books/v1/volumes");
  const quote = (text: string) => `"${text.replaceAll('"', "")}"`;
  const words = `intitle:${quote(title)}${author ? ` inauthor:${quote(author)}` : ""}`;
  url.searchParams.set("q", words);
  url.searchParams.set("maxResults", "5");
  url.searchParams.set("key", key);
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Google Books answered ${response.status}`);
  return parseGoogleSearch(await response.json());
}
