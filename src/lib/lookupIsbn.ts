import { mergeLookups, type LookupResult } from "./bookLookup";
import { lookupGoogleBooks } from "./googleBooks";
import { toIsbn13 } from "./isbn";
import { lookupOpenLibrary } from "./openLibrary";

/** What a lookup gives back. */
export type LookupOutcome =
  | { status: "found"; result: LookupResult }
  | { status: "not_found" }
  | { status: "invalid_isbn" }
  /** A provider failed and none of the others found the book, so it is not known whether it exists. */
  | { status: "unavailable" };

/**
 * Finds a book by ISBN. Google Books is asked first (when there is a key) and
 * Open Library next; what one lacks the other fills in, and the covers of both
 * are kept so the person can choose. One provider failing is not an error as
 * long as the other answers.
 *
 * @param input - The ISBN as typed or scanned.
 * @param options.googleKey - The Google Books key, if there is one.
 * @param options.fetchImpl - `fetch`, replaceable in tests.
 * @returns The outcome: found, not found, an invalid ISBN, or providers unavailable.
 */
export async function lookupIsbn(
  input: string,
  options: { googleKey?: string; fetchImpl?: typeof fetch } = {},
): Promise<LookupOutcome> {
  const isbn = toIsbn13(input);
  if (!isbn) return { status: "invalid_isbn" };
  const { googleKey, fetchImpl = fetch } = options;

  const providers = [
    googleKey ? lookupGoogleBooks(isbn, googleKey, fetchImpl) : null,
    lookupOpenLibrary(isbn, fetchImpl),
  ].filter((p): p is Promise<LookupResult | null> => p !== null);
  const settled = await Promise.allSettled(providers);

  const found = settled.flatMap((s) =>
    s.status === "fulfilled" && s.value ? [s.value] : [],
  );
  const merged = mergeLookups(found);
  if (merged) return { status: "found", result: merged };
  // If a provider failed, "not found" would be a guess: say that we could not check.
  return settled.some((s) => s.status === "rejected")
    ? { status: "unavailable" }
    : { status: "not_found" };
}
