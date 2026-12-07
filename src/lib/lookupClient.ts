import { z } from "zod";
import { lookupResultSchema, type LookupResult } from "./bookLookup";

/** What the lookup call gives back to the screen. */
export type LookupAnswer =
  | { status: "found"; result: LookupResult }
  | {
      status:
        | "not_found"
        | "invalid_isbn"
        | "unavailable"
        | "unauthorized"
        | "offline";
    };

const foundSchema = z.object({ result: lookupResultSchema });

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
    ? { status: "found", result: parsed.data.result }
    : { status: "unavailable" };
}
