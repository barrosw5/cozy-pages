import { mergeLookups, type LookupResult } from "./bookLookup";
import { matchQuality, type MatchQuality } from "./coverMatch";
import { searchGoogleBooks } from "./googleBooks";
import { searchOpenLibrary } from "./openLibrary";

export { matchQuality, type MatchQuality } from "./coverMatch";

/** What a search by title and author finds: the book, and how sure it is the one she has. */
export type SearchFound = { result: LookupResult; match: MatchQuality };

/**
 * Looks for the book she has by its title and author, for the covers of books
 * that came from a spreadsheet. A provider's list is read for a **sure** match first
 * (see `matchQuality`) and, if there is none, for a **close** one (a very similar
 * title, the same author), which the caller shows to her to confirm instead of
 * trusting. One provider failing is fine as long as the other answers.
 *
 * @param wanted - The title and first author.
 * @param options.googleKey - The Google Books key, if there is one.
 * @param options.fetchImpl - `fetch`, replaceable in tests.
 * @returns The book and how sure it is, or `"not_found"` when no provider has even a close match, or
 *   `"unavailable"` when a provider failed and no other found it (so nothing is known).
 */
export async function searchBooks(
  wanted: { title: string; author?: string },
  options: { googleKey?: string; fetchImpl?: typeof fetch } = {},
): Promise<SearchFound | "not_found" | "unavailable"> {
  const { googleKey, fetchImpl = fetch } = options;
  const settled = await Promise.allSettled([
    googleKey
      ? searchGoogleBooks(wanted.title, wanted.author, googleKey, fetchImpl)
      : Promise.resolve([]),
    searchOpenLibrary(wanted.title, wanted.author, fetchImpl),
  ]);
  const matches = settled.flatMap((s) => {
    if (s.status !== "fulfilled") return [];
    const ranked = s.value.flatMap((candidate) => {
      const match = matchQuality(wanted, candidate);
      return match ? [{ candidate, match }] : [];
    });
    // The best of each provider: a sure match before a close one, then the order it came in.
    const best =
      ranked.find((r) => r.match === "sure") ??
      ranked.find((r) => r.match === "close");
    return best ? [best] : [];
  });
  const sure = matches.filter((m) => m.match === "sure");
  const chosen = sure.length > 0 ? sure : matches;
  const merged = mergeLookups(chosen.map((m) => m.candidate));
  if (merged) {
    return { result: merged, match: sure.length > 0 ? "sure" : "close" };
  }
  return settled.some((s) => s.status === "rejected")
    ? "unavailable"
    : "not_found";
}
