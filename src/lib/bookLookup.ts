import { z } from "zod";

/** A cover found for a book, and where it comes from. */
export const coverCandidateSchema = z.object({
  source: z.enum(["google", "openlibrary"]),
  url: z.url({ protocol: /^https$/ }),
});
export type CoverCandidate = z.infer<typeof coverCandidateSchema>;

/**
 * What a lookup by ISBN finds: only facts about the book (title, authors,
 * publisher, year, pages, genres) and the addresses of covers. Texts such as
 * synopses are not kept: they are shown, not copied (CLAUDE.md, Google Books terms).
 */
export const lookupResultSchema = z.object({
  isbn: z.string(),
  title: z.string().min(1),
  authors: z.array(z.string()),
  publisher: z.string().optional(),
  publishedYear: z.number().int().optional(),
  pageCount: z.number().int().optional(),
  genres: z.array(z.string()).optional(),
  covers: z.array(coverCandidateSchema),
});
export type LookupResult = z.infer<typeof lookupResultSchema>;

/**
 * Finds a four-digit year in a date as providers write it ("2003", "2003-01-01", "March 2003").
 *
 * @param text - The date text, if any.
 * @returns The year, or `undefined` if there is none.
 */
export function yearFrom(text: string | undefined): number | undefined {
  const match = text?.match(/\b(1[0-9]{3}|20[0-9]{2})\b/);
  return match ? Number(match[1]) : undefined;
}

/** Turns an address into `https` (providers still send `http` for some covers). */
export function toHttps(url: string): string {
  return url.replace(/^http:\/\//, "https://");
}

/**
 * Joins what several providers found for the same ISBN. The first provider's
 * answer wins for each field, and the others fill in what it lacked. Covers are
 * all kept, without repeats, in the order the providers came in.
 *
 * @param results - What each provider found (providers with nothing are left out), best first.
 * @returns The joined result, or `null` if no provider found anything.
 */
export function mergeLookups(results: LookupResult[]): LookupResult | null {
  const [first, ...rest] = results;
  if (!first) return null;
  const merged: LookupResult = { ...first, covers: [...first.covers] };
  for (const other of rest) {
    merged.publisher ??= other.publisher;
    merged.publishedYear ??= other.publishedYear;
    merged.pageCount ??= other.pageCount;
    merged.genres ??= other.genres;
    if (merged.authors.length === 0) merged.authors = other.authors;
    for (const cover of other.covers) {
      if (!merged.covers.some((c) => c.url === cover.url))
        merged.covers.push(cover);
    }
  }
  return merged;
}
