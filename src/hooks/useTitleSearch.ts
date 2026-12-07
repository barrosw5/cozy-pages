"use client";

import { useState } from "react";
import { getIdToken } from "@/lib/authToken";
import type { LookupResult } from "@/lib/bookLookup";
import { requestFind, type FindAnswer } from "@/lib/lookupClient";

/** Where a search by title stands. */
export type TitleSearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "found"; results: LookupResult[] }
  | { status: Exclude<FindAnswer["status"], "found"> };

/** What the search needs from outside, replaceable in stories and tests. */
export type TitleSearchDeps = {
  getToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
};

/**
 * A search for books by title (and author). It asks only when told to (when she
 * sends the form, never on each key), because the book services limit how often they can be asked.
 *
 * @param deps - The way to get the token and to call the server (the real ones by default).
 * @returns The state of the search and `search`.
 */
export function useTitleSearch(deps: TitleSearchDeps = {}): {
  state: TitleSearchState;
  search: (text: string) => Promise<void>;
} {
  const [state, setState] = useState<TitleSearchState>({ status: "idle" });

  return {
    state,
    search: async (text) => {
      if (text.trim().length < 2) {
        setState({ status: "invalid_query" });
        return;
      }
      setState({ status: "loading" });
      const token = await (deps.getToken ?? getIdToken)();
      if (!token) {
        setState({ status: "unauthorized" });
        return;
      }
      const answer = await requestFind(text.trim(), token, deps.fetchImpl);
      setState(
        answer.status === "found"
          ? { status: "found", results: answer.results }
          : { status: answer.status },
      );
    },
  };
}
