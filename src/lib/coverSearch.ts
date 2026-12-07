import type { BookPatch } from "./books";
import type { LookupAnswer } from "./lookupClient";

/** A book to find a cover for. */
export type CoverJob = {
  id: string;
  title: string;
  author?: string;
  /** The ISBN, when the book has one: it finds the exact edition, so it is tried before the title. */
  isbn?: string;
};

/** Why the search stopped before the end. */
export type CoverSearchStop =
  "cancelled" | "offline" | "unauthorized" | "unavailable";

/** Where the search for covers stands. */
export type CoverSearchState =
  | { status: "idle" }
  | { status: "running"; done: number; total: number; found: number }
  | { status: "finished"; done: number; total: number; found: number }
  | {
      status: "stopped";
      reason: CoverSearchStop;
      done: number;
      total: number;
      found: number;
    };

/** After this many answers in a row that the providers are down, the search gives up. */
export const GIVE_UP_AFTER = 3;

/**
 * Looks for the covers of a list of books, one after the other and slowly (the
 * providers ask for that). A confident match gives the book its cover address
 * and its spine colour. It stops by itself when she is offline or signed out,
 * or after several answers in a row that the providers are down, and when asked to.
 *
 * @param jobs - The books to look for (the caller leaves out those that already have a cover).
 * @param deps.search - Asks for one book's cover (`null` when nobody is signed in, so there is no token).
 * @param deps.apply - Changes a book.
 * @param deps.colorFor - The spine colour for a cover address.
 * @param deps.sleep - Waits a number of ms.
 * @param deps.shouldStop - Whether she asked to stop.
 * @param deps.onProgress - Called with the state at every step, and at the end.
 * @param pauseMs - The pause between two requests.
 */
export async function runCoverSearch(
  jobs: readonly CoverJob[],
  deps: {
    search: (job: CoverJob) => Promise<LookupAnswer | null>;
    /** Called with a book and what to give it; `match` says how sure the cover is the right one (a search by title can only be `close`). */
    apply: (id: string, patch: BookPatch, match?: "sure" | "close") => void;
    colorFor: (url: string) => Promise<string | null>;
    sleep: (ms: number) => Promise<void>;
    shouldStop: () => boolean;
    onProgress: (state: CoverSearchState) => void;
  },
  pauseMs: number,
): Promise<void> {
  const total = jobs.length;
  let found = 0;
  let down = 0;
  for (let done = 0; done < total; done++) {
    const stopped = (reason: CoverSearchStop) =>
      deps.onProgress({ status: "stopped", reason, done, total, found });
    if (deps.shouldStop()) return stopped("cancelled");
    deps.onProgress({ status: "running", done, total, found });
    const job = jobs[done]!;
    const answer = await deps.search(job);
    if (deps.shouldStop()) return stopped("cancelled");
    if (answer === null) return stopped("unauthorized");
    if (answer.status === "offline" || answer.status === "unauthorized") {
      return stopped(answer.status);
    }
    down = answer.status === "unavailable" ? down + 1 : 0;
    if (down >= GIVE_UP_AFTER) return stopped("unavailable");
    const cover =
      answer.status === "found" ? answer.result.covers[0]?.url : undefined;
    if (cover && answer.status === "found") {
      found++;
      deps.apply(job.id, { coverUrl: cover }, answer.match);
      const spineColor = await deps.colorFor(cover);
      if (spineColor) deps.apply(job.id, { spineColor });
    }
    if (done < total - 1) await deps.sleep(pauseMs);
  }
  deps.onProgress({ status: "finished", done: total, total, found });
}
