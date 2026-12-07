import type { LookupResult } from "./bookLookup";
import { normalizeText } from "./filterBooks";
import { queryGoogleBooks } from "./googleBooks";
import { queryOpenLibrary } from "./openLibrary";

/** What a search by words gives back. */
export type FindOutcome =
  | { status: "found"; results: LookupResult[] }
  /** A provider failed and the others found nothing, so it is not known whether the book exists. */
  | { status: "unavailable" };

/** Two results are the same book when they share an ISBN, or the same title and first author. */
function sameBook(a: LookupResult, b: LookupResult): boolean {
  if (a.isbn && a.isbn === b.isbn) return true;
  return (
    normalizeText(a.title) === normalizeText(b.title) &&
    normalizeText(a.authors[0] ?? "") === normalizeText(b.authors[0] ?? "")
  );
}

/**
 * Joins the lists of several providers: the first provider's entry wins, and
 * an entry of another provider that is the same book only adds what the first
 * lacked (an ISBN, a cover).
 *
 * @param lists - What each provider found, best provider first.
 * @param max - The most results to keep.
 * @returns One list without repeats, in order.
 */
export function mergeResults(
  lists: readonly LookupResult[][],
  max = 8,
): LookupResult[] {
  const merged: LookupResult[] = [];
  for (const result of lists.flat()) {
    const seen = merged.find((other) => sameBook(other, result));
    if (!seen) {
      merged.push({ ...result, covers: [...result.covers] });
      continue;
    }
    seen.isbn ||= result.isbn;
    seen.publishedYear ??= result.publishedYear;
    for (const cover of result.covers) {
      if (!seen.covers.some((c) => c.url === cover.url))
        seen.covers.push(cover);
    }
  }
  return merged.slice(0, max);
}

/**
 * Searches for books by words, to choose one from a list (the title, or a few
 * words of it, with the author if she likes). Unlike a search by ISBN it gives
 * several candidates and does not try to be sure which one is meant.
 *
 * @param text - What was typed.
 * @param options.googleKey - The Google Books key, if there is one.
 * @param options.fetchImpl - `fetch`, replaceable in tests.
 * @returns The candidates (possibly none), or `unavailable` when a provider failed and none found anything.
 */
export async function findBooks(
  text: string,
  options: { googleKey?: string; fetchImpl?: typeof fetch } = {},
): Promise<FindOutcome> {
  const { googleKey, fetchImpl = fetch } = options;
  const settled = await Promise.allSettled([
    googleKey
      ? queryGoogleBooks(text, googleKey, fetchImpl)
      : Promise.resolve([]),
    queryOpenLibrary(text, fetchImpl),
  ]);
  const results = mergeResults(
    settled.map((s) => (s.status === "fulfilled" ? s.value : [])),
  );
  if (results.length > 0) return { status: "found", results };
  return settled.some((s) => s.status === "rejected")
    ? { status: "unavailable" }
    : { status: "found", results: [] };
}
