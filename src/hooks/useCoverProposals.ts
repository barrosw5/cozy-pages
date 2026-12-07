"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getIdToken } from "@/lib/authToken";
import type { BookPatch } from "@/lib/books";
import { lookupCoverFor } from "@/lib/coverCandidates";
import {
  runCoverSearch,
  type CoverJob,
  type CoverSearchState,
} from "@/lib/coverSearch";
import { spineColorForCover } from "@/lib/spineColorFor";

export type { CoverJob, CoverSearchState } from "@/lib/coverSearch";

/** A cover found for a book, waiting for her to say yes. */
export type CoverProposal = {
  id: string;
  title: string;
  author?: string;
  isbn?: string;
  /** The address of the cover found. */
  url: string;
  /** `sure`: the same book (an ISBN, or the same title and author). `close`: a similar title, the same author: she should look. */
  match: "sure" | "close";
};

/** What the search needs from outside, replaceable in stories and tests. */
export type CoverProposalsDeps = {
  getToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
  spineColor?: (url: string) => Promise<string | null>;
  /** Pause between two requests, in ms. Open Library asks for at most one request a second. */
  pauseMs?: number;
};

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Looks for the covers of a list of books (by ISBN when they have one, and by
 * title and author otherwise) and **proposes** them: nothing is saved until she
 * confirms. The sure ones start chosen and the close ones start unchosen, because a wrong
 * cover is worse than none. It is slow on purpose (the providers ask for that), can be
 * stopped, and stops by itself when she is offline.
 *
 * @param update - Changes a book.
 * @param deps - The way to get the token and to call the server (the real ones by default).
 * @returns The state of the search, the proposals, which are chosen, and the actions.
 */
export function useCoverProposals(
  update: (id: string, patch: BookPatch) => void,
  deps: CoverProposalsDeps = {},
): {
  search: CoverSearchState;
  proposals: CoverProposal[];
  /** The books the search found no cover for (once it has finished or stopped), so she can choose one by hand. */
  unmatched: CoverJob[];
  selected: ReadonlySet<string>;
  /** How many covers the last "use" saved (`null` before any). */
  applied: number | null;
  start: (jobs: readonly CoverJob[]) => void;
  stop: () => void;
  toggle: (id: string) => void;
  /** Puts a cover she chose by hand in place of the one proposed (or in place of none) for a book, and chooses it. */
  choose: (id: string, url: string) => void;
  /** Saves the chosen covers (and the spine colour of each). */
  apply: () => Promise<void>;
  /** Throws the proposals away. */
  discard: () => void;
} {
  const [search, setSearch] = useState<CoverSearchState>({ status: "idle" });
  const [proposals, setProposals] = useState<CoverProposal[]>([]);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [applied, setApplied] = useState<number | null>(null);
  const [jobs, setJobs] = useState<readonly CoverJob[]>([]);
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
    setProposals([]);
    setSelected(new Set());
    setApplied(null);
    setJobs(jobs);
    if (jobs.length === 0) return;
    const byId = new Map(jobs.map((job) => [job.id, job]));
    const {
      getToken = getIdToken,
      fetchImpl,
      pauseMs = 1100,
    } = depsRef.current;
    void runCoverSearch(
      jobs,
      {
        search: async (job) => {
          const token = await getToken();
          return token ? lookupCoverFor(job, token, fetchImpl) : null;
        },
        apply: (id, patch, match) => {
          const job = byId.get(id);
          if (!patch.coverUrl || !job) return;
          const quality = match ?? "close";
          setProposals((now) => [
            ...now,
            {
              id,
              title: job.title,
              author: job.author,
              isbn: job.isbn,
              url: patch.coverUrl!,
              match: quality,
            },
          ]);
          // A sure match starts chosen; a close one waits for her.
          if (quality === "sure") setSelected((now) => new Set(now).add(id));
        },
        // The spine colour is taken when the cover is saved, not now.
        colorFor: async () => null,
        sleep,
        shouldStop: () => cancelled.current,
        onProgress: setSearch,
      },
      pauseMs,
    );
  }, []);

  const stop = useCallback(() => {
    cancelled.current = true;
  }, []);

  const toggle = useCallback((id: string) => {
    setSelected((now) => {
      const next = new Set(now);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);

  const choose = useCallback(
    (id: string, url: string) => {
      const job = jobs.find((candidate) => candidate.id === id);
      if (!job) return;
      setProposals((now) => [
        ...now.filter((p) => p.id !== id),
        {
          id,
          title: job.title,
          author: job.author,
          isbn: job.isbn,
          url,
          // She chose it herself: it is the right one.
          match: "sure",
        },
      ]);
      setSelected((now) => new Set(now).add(id));
    },
    [jobs],
  );

  const apply = useCallback(async () => {
    const chosen = proposals.filter((p) => selected.has(p.id));
    const colorFor =
      depsRef.current.spineColor ??
      ((url: string) => spineColorForCover({ coverUrl: url }));
    // The covers are saved at once; the colours follow one by one, and a book gets its colour when it is ready.
    for (const proposal of chosen) {
      updateRef.current(proposal.id, { coverUrl: proposal.url });
    }
    setApplied(chosen.length);
    setProposals([]);
    setSelected(new Set());
    setJobs([]);
    for (const proposal of chosen) {
      const spineColor = await colorFor(proposal.url).catch(() => null);
      if (spineColor) updateRef.current(proposal.id, { spineColor });
    }
  }, [proposals, selected]);

  const discard = useCallback(() => {
    setProposals([]);
    setSelected(new Set());
    setJobs([]);
  }, []);

  // Once the search is over, the books it found nothing for can be given a cover by hand.
  const unmatched =
    search.status === "finished" || search.status === "stopped"
      ? jobs.filter((job) => !proposals.some((p) => p.id === job.id))
      : [];

  return {
    search,
    proposals,
    unmatched,
    selected,
    applied,
    start,
    stop,
    toggle,
    choose,
    apply,
    discard,
  };
}
