import { matchQuality } from "./coverMatch";
import type { CoverJob } from "./coverSearch";
import { toIsbn13 } from "./isbn";
import {
  requestFind,
  requestLookup,
  requestSearch,
  type LookupAnswer,
} from "./lookupClient";

/** One cover she can choose, and a few words to tell which book it is of. */
export type CoverCandidate = { url: string; label: string };

/** What a search for covers gives back to the screen. */
export type CoverCandidates =
  | { status: "found"; covers: CoverCandidate[] }
  | { status: "none" | "unavailable" | "unauthorized" | "offline" };

/** The most covers offered to choose from. */
export const MAX_CANDIDATES = 6;

/**
 * Looks for covers for the book in the form, to choose from. With an ISBN it
 * asks for that edition first (every cover the providers have for it); if that gives
 * none, or there is no ISBN, it searches by title and author and offers the cover of
 * each book it finds, the likeliest first (same title and author, then a similar title, then the rest).
 *
 * @param book - The ISBN, the title and the first author, whatever the form has.
 * @param token - The person's Firebase ID token.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns Up to `MAX_CANDIDATES` covers, or why there are none.
 */
export async function requestCovers(
  book: { isbn?: string; title?: string; author?: string },
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<CoverCandidates> {
  const covers: CoverCandidate[] = [];
  const add = (url: string, label: string) => {
    if (covers.length < MAX_CANDIDATES && !covers.some((c) => c.url === url)) {
      covers.push({ url, label });
    }
  };
  const failures: string[] = [];

  const isbn = book.isbn ? toIsbn13(book.isbn) : null;
  if (isbn) {
    const answer = await requestLookup(isbn, token, fetchImpl);
    if (answer.status === "found") {
      for (const cover of answer.result.covers)
        add(cover.url, answer.result.title);
    } else if (
      answer.status !== "not_found" &&
      answer.status !== "invalid_isbn"
    ) {
      failures.push(answer.status);
    }
  }

  const title = book.title?.trim();
  if (covers.length === 0 && title) {
    const query = [title, book.author].filter(Boolean).join(" ");
    const answer = await requestFind(query, token, fetchImpl);
    if (answer.status === "found") {
      const rank = (r: { title: string; authors: string[] }) => {
        const quality = matchQuality({ title, author: book.author }, r);
        return quality === "sure" ? 0 : quality === "close" ? 1 : 2;
      };
      const ordered = [...answer.results].sort((a, b) => rank(a) - rank(b));
      for (const result of ordered) {
        const label = [result.title, result.authors[0], result.publishedYear]
          .filter(Boolean)
          .join(" · ");
        for (const cover of result.covers) add(cover.url, label);
      }
    } else if (answer.status !== "invalid_query") {
      failures.push(answer.status);
    }
  }

  if (covers.length > 0) return { status: "found", covers };
  // Nothing found: say why when the reason was a failure, not a book the providers do not know.
  for (const reason of ["offline", "unauthorized", "unavailable"] as const) {
    if (failures.includes(reason)) return { status: reason };
  }
  return { status: "none" };
}

/**
 * Looks for the cover of one book of a batch (see `runCoverSearch`): by its ISBN
 * when it has one (the exact edition, so it is always a sure match), and by its title and
 * author when it has none, or the ISBN gave no cover.
 *
 * @param job - The book.
 * @param token - The person's Firebase ID token.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The answer; a search by title says how sure it is (`match`).
 */
export async function lookupCoverFor(
  job: CoverJob,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LookupAnswer> {
  const isbn = job.isbn ? toIsbn13(job.isbn) : null;
  if (isbn) {
    const byIsbn = await requestLookup(isbn, token, fetchImpl);
    if (byIsbn.status === "found" && byIsbn.result.covers.length > 0) {
      return { ...byIsbn, match: "sure" };
    }
    // Being offline or signed out would be the same for the title search: stop here.
    if (byIsbn.status === "offline" || byIsbn.status === "unauthorized") {
      return byIsbn;
    }
  }
  return requestSearch(
    { title: job.title, author: job.author },
    token,
    fetchImpl,
  );
}
