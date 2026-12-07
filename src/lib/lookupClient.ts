import { z } from "zod";
import { lookupResultSchema, type LookupResult } from "./bookLookup";

/** What the lookup call gives back to the screen. */
export type LookupAnswer =
  | {
      status: "found";
      result: LookupResult;
      /** For a search by title and author: how sure it is the book she has (a search by ISBN is always sure). */
      match?: "sure" | "close";
    }
  | {
      status:
        | "not_found"
        | "invalid_isbn"
        | "unavailable"
        | "unauthorized"
        | "offline";
    };

const foundSchema = z.object({
  result: lookupResultSchema,
  match: z.enum(["sure", "close"]).optional(),
});

/**
 * Asks our server (`GET /api/books/lookup`) about an ISBN.
 *
 * @param isbn - The ISBN as typed or scanned.
 * @param token - The person's Firebase ID token.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The answer. A failure to reach the server at all is `"offline"`.
 */
export async function requestLookup(
  isbn: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LookupAnswer> {
  let response: Response;
  try {
    response = await fetchImpl(
      `/api/books/lookup?isbn=${encodeURIComponent(isbn)}`,
      {
        headers: { authorization: `Bearer ${token}` },
      },
    );
  } catch {
    return { status: "offline" };
  }
  if (response.status === 401) return { status: "unauthorized" };
  if (response.status === 400) return { status: "invalid_isbn" };
  if (response.status === 404) return { status: "not_found" };
  if (!response.ok) return { status: "unavailable" };
  const parsed = foundSchema.safeParse(await response.json().catch(() => null));
  return parsed.success
    ? { status: "found", result: parsed.data.result }
    : { status: "unavailable" };
}

/**
 * Asks our server (`GET /api/books/search`) for the cover of a book by its title and author.
 *
 * @param wanted - The title and first author she has.
 * @param token - The person's Firebase ID token.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The answer. A failure to reach the server at all is `"offline"`.
 */
export async function requestSearch(
  wanted: { title: string; author?: string },
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LookupAnswer> {
  const query = new URLSearchParams({ title: wanted.title });
  if (wanted.author) query.set("author", wanted.author);
  let response: Response;
  try {
    response = await fetchImpl(`/api/books/search?${query}`, {
      headers: { authorization: `Bearer ${token}` },
    });
  } catch {
    return { status: "offline" };
  }
  if (response.status === 401) return { status: "unauthorized" };
  if (response.status === 404) return { status: "not_found" };
  if (!response.ok) return { status: "unavailable" };
  const parsed = foundSchema.safeParse(await response.json().catch(() => null));
  return parsed.success
    ? {
        status: "found",
        result: parsed.data.result,
        match: parsed.data.match ?? "sure",
      }
    : { status: "unavailable" };
}

/** What the search by words gives back to the screen. */
export type FindAnswer =
  | { status: "found"; results: LookupResult[] }
  | {
      status: "invalid_query" | "unavailable" | "unauthorized" | "offline";
    };

const findSchema = z.object({ results: z.array(lookupResultSchema) });

/**
 * Asks our server (`GET /api/books/find`) for books matching some words.
 *
 * @param text - The title (and author) as typed.
 * @param token - The person's Firebase ID token.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The candidates (possibly none). A failure to reach the server at all is `"offline"`.
 */
export async function requestFind(
  text: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<FindAnswer> {
  let response: Response;
  try {
    response = await fetchImpl(
      `/api/books/find?q=${encodeURIComponent(text)}`,
      {
        headers: { authorization: `Bearer ${token}` },
      },
    );
  } catch {
    return { status: "offline" };
  }
  if (response.status === 401) return { status: "unauthorized" };
  if (response.status === 400) return { status: "invalid_query" };
  if (!response.ok) return { status: "unavailable" };
  const parsed = findSchema.safeParse(await response.json().catch(() => null));
  return parsed.success
    ? { status: "found", results: parsed.data.results }
    : { status: "unavailable" };
}
