"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getIdToken } from "@/lib/authToken";
import type { BookPatch } from "@/lib/books";
import { requestSearch } from "@/lib/lookupClient";
import { spineColorForCover } from "@/lib/spineColorFor";

/** A book to find a cover for. */
export type CoverJob = { id: string; title: string; author?: string };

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

/** What the search needs from outside, replaceable in stories and tests. */
export type CoverSearchDeps = {
  getToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
  spineColor?: (url: string) => Promise<string | null>;
  /** Pause between two requests, in ms. Open Library asks for at most one request a second. */
  pauseMs?: number;
};

/** After this many answers in a row that the providers are down, the search gives up. */
const GIVE_UP_AFTER = 3;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Looks for the covers of books that came from a spreadsheet, one after the
 * other and slowly (the providers ask for that). A confident match gives the
 * book its cover address and its spine colour; it never replaces a cover the
 * book already has. It can be stopped, and stops by itself if she is offline.
 *
 * @param update - Changes a book.
 * @param deps - The way to get the token and to call the server (the real ones by default).
 * @returns The state, `start` (with the books to look for) and `stop`.
 */
export function useCoverSearch(
  update: (id: string, patch: BookPatch) => void,
  deps: CoverSearchDeps = {},
): {
  state: CoverSearchState;
  start: (jobs: readonly CoverJob[]) => void;
  stop: () => void;
} {
  const [state, setState] = useState<CoverSearchState>({ status: "idle" });
  const cancelled = useRef(false);
  const updateRef = useRef(update);
  const depsRef = useRef(deps);
  // The search runs for a long time: it always uses the latest of these, not the ones from when it started.
  useEffect(() => {
    updateRef.current = update;
    depsRef.current = deps;
  });

  const start = useCallback((jobs: readonly CoverJob[]) => {
    cancelled.current = false;
    const total = jobs.length;
    if (total === 0) return;
    void (async () => {
      const {
        getToken = getIdToken,
        fetchImpl,
        pauseMs = 1100,
      } = depsRef.current;
      const colorFor =
        depsRef.current.spineColor ??
        ((url: string) => spineColorForCover({ coverUrl: url }));
      let found = 0;
      let down = 0;
      for (let done = 0; done < total; done++) {
        const stopped = (reason: CoverSearchStop) =>
          setState({ status: "stopped", reason, done, total, found });
        if (cancelled.current) return stopped("cancelled");
        setState({ status: "running", done, total, found });
        const token = await getToken();
        if (!token) return stopped("unauthorized");
        const job = jobs[done]!;
        const answer = await requestSearch(
          { title: job.title, author: job.author },
          token,
          fetchImpl,
        );
        if (cancelled.current) return stopped("cancelled");
        if (answer.status === "offline" || answer.status === "unauthorized") {
          return stopped(answer.status);
        }
        down = answer.status === "unavailable" ? down + 1 : 0;
        if (down >= GIVE_UP_AFTER) return stopped("unavailable");
        const cover =
          answer.status === "found" ? answer.result.covers[0]?.url : undefined;
        if (cover) {
          found++;
          updateRef.current(job.id, { coverUrl: cover });
          const spineColor = await colorFor(cover);
          if (spineColor) updateRef.current(job.id, { spineColor });
        }
        if (done < total - 1) await sleep(pauseMs);
      }
      setState({ status: "finished", done: total, total, found });
    })();
  }, []);

  const stop = useCallback(() => {
    cancelled.current = true;
  }, []);

  return { state, start, stop };
}
