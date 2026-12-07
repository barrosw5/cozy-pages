import { mergeLookups, type LookupResult } from "./bookLookup";
import { normalizeText } from "./filterBooks";
import { searchGoogleBooks } from "./googleBooks";
import { searchOpenLibrary } from "./openLibrary";

/** Words and signs in lowercase without accents, one space between words. */
const words = (text: string) =>
  normalizeText(text)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Whether a book a provider found is the one she means. The title must be the
 * same (a subtitle after it is fine: "Dom Casmurro: romance"), and when an author is
 * known, the last word of her name must be one of the author's words. A wrong
 * cover is worse than none, so when in doubt the answer is no.
 *
 * @param wanted - The title and first author she has.
 * @param found - A book a provider found.
 * @returns Whether to trust it.
 */
export function isConfidentMatch(
  wanted: { title: string; author?: string },
  found: Pick<LookupResult, "title" | "authors">,
): boolean {
  const wantedTitle = words(wanted.title);
  const foundTitle = words(found.title);
  if (wantedTitle === "") return false;
  const rest = normalizeText(found.title).startsWith(
    normalizeText(wanted.title),
  )
    ? normalizeText(found.title).slice(normalizeText(wanted.title).length)
    : null;
  const sameTitle =
    foundTitle === wantedTitle || (rest !== null && /^s*[:-–—(]/.test(rest));
  if (!sameTitle) return false;
  const surname = words(wanted.author ?? "")
    .split(" ")
    .pop();
  if (!surname) return true;
  return found.authors.some((author) =>
    words(author).split(" ").includes(surname),
  );
}

/**
 * Looks for the book she has by its title and author, for the covers of books
 * that came from a spreadsheet. Only a confident match counts (see
 * `isConfidentMatch`); one provider failing is fine as long as the other answers.
 *
 * @param wanted - The title and first author.
 * @param options.googleKey - The Google Books key, if there is one.
 * @param options.fetchImpl - `fetch`, replaceable in tests.
 * @returns The book, or `"not_found"` when no provider has a confident match, or
 *   `"unavailable"` when a provider failed and no other found it (so nothing is known).
 */
export async function searchBooks(
  wanted: { title: string; author?: string },
  options: { googleKey?: string; fetchImpl?: typeof fetch } = {},
): Promise<LookupResult | "not_found" | "unavailable"> {
  const { googleKey, fetchImpl = fetch } = options;
  const settled = await Promise.allSettled([
    googleKey
      ? searchGoogleBooks(wanted.title, wanted.author, googleKey, fetchImpl)
      : Promise.resolve([]),
    searchOpenLibrary(wanted.title, wanted.author, fetchImpl),
  ]);
  const found = settled.flatMap((s) => {
    if (s.status !== "fulfilled") return [];
    const match = s.value.find((candidate) =>
      isConfidentMatch(wanted, candidate),
    );
    return match ? [match] : [];
  });
  const merged = mergeLookups(found);
  if (merged) return merged;
  return settled.some((s) => s.status === "rejected")
    ? "unavailable"
    : "not_found";
}
