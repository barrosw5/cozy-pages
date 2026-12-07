"use client";

import { useState } from "react";
import { getIdToken } from "@/lib/authToken";
import { requestCovers, type CoverCandidate } from "@/lib/coverCandidates";

/** Where a search for covers stands. */
export type CoverCandidatesState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "found"; covers: CoverCandidate[] }
  | { status: "none" | "unavailable" | "unauthorized" | "offline" };

/** What the search needs from outside, replaceable in stories and tests. */
export type CoverCandidatesDeps = {
  getToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
};

/**
 * Looks for covers for one book, to choose from (see `requestCovers`). It asks
 * only when told to, because the book services limit how often they can be asked.
 *
 * @param deps - The way to get the token and to call the server (the real ones by default).
 * @returns The state and `search`.
 */
export function useCoverCandidates(deps: CoverCandidatesDeps = {}): {
  state: CoverCandidatesState;
  search: (book: {
    isbn?: string;
    title?: string;
    author?: string;
  }) => Promise<void>;
} {
  const [state, setState] = useState<CoverCandidatesState>({ status: "idle" });

  return {
    state,
    search: async (book) => {
      setState({ status: "loading" });
      const token = await (deps.getToken ?? getIdToken)();
      if (!token) {
        setState({ status: "unauthorized" });
        return;
      }
      setState(await requestCovers(book, token, deps.fetchImpl));
    },
  };
}
