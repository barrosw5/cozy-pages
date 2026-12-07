"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getIdToken } from "@/lib/authToken";
import type { BookPatch } from "@/lib/books";
import {
  runCoverSearch,
  type CoverJob,
  type CoverSearchState,
} from "@/lib/coverSearch";
import { requestSearch } from "@/lib/lookupClient";
import { spineColorForCover } from "@/lib/spineColorFor";

export type { CoverJob, CoverSearchState } from "@/lib/coverSearch";

/** What the search needs from outside, replaceable in stories and tests. */
export type CoverSearchDeps = {
  getToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
  spineColor?: (url: string) => Promise<string | null>;
  /** Pause between two requests, in ms. Open Library asks for at most one request a second. */
  pauseMs?: number;
};

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Looks for the covers of books that came from a spreadsheet (see `runCoverSearch`).
 * It never replaces a cover a book already has: the caller only gives it books without one.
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
    if (jobs.length === 0) return;
    const {
      getToken = getIdToken,
      fetchImpl,
      spineColor,
      pauseMs = 1100,
    } = depsRef.current;
    void runCoverSearch(
      jobs,
      {
        search: async (job) => {
          const token = await getToken();
          return token
            ? requestSearch(
                { title: job.title, author: job.author },
                token,
                fetchImpl,
              )
            : null;
        },
        apply: (id, patch) => updateRef.current(id, patch),
        colorFor:
          spineColor ?? ((url) => spineColorForCover({ coverUrl: url })),
        sleep,
        shouldStop: () => cancelled.current,
        onProgress: setState,
      },
      pauseMs,
    );
  }, []);

  const stop = useCallback(() => {
    cancelled.current = true;
  }, []);

  return { state, start, stop };
}
