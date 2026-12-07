"use client";

import { useState } from "react";
import { getIdToken } from "@/lib/authToken";
import type { LookupResult } from "@/lib/bookLookup";
import { toIsbn13 } from "@/lib/isbn";
import { requestLookup, type LookupAnswer } from "@/lib/lookupClient";

/** Where an ISBN lookup stands. */
export type LookupState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "found"; result: LookupResult }
  | { status: Exclude<LookupAnswer["status"], "found"> };

/** What the lookup needs from outside, replaceable in stories and tests. */
export type LookupDeps = {
  getToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
};

/**
 * An ISBN lookup: checks the ISBN here first (a typo never reaches the server),
 * then asks our server with the person's token.
 *
 * @param deps - The way to get the token and to call the server (the real ones by default).
 * @returns The state of the lookup and `lookup`, which resolves with the book it found, if any.
 */
export function useIsbnLookup(deps: LookupDeps = {}): {
  state: LookupState;
  lookup: (input: string) => Promise<LookupResult | null>;
} {
  const [state, setState] = useState<LookupState>({ status: "idle" });

  return {
    state,
    lookup: async (input) => {
      if (!toIsbn13(input)) {
        setState({ status: "invalid_isbn" });
        return null;
      }
      setState({ status: "loading" });
      const token = await (deps.getToken ?? getIdToken)();
      if (!token) {
        setState({ status: "unauthorized" });
        return null;
      }
      const answer = await requestLookup(input, token, deps.fetchImpl);
      setState(answer.status === "found" ? answer : { status: answer.status });
      return answer.status === "found" ? answer.result : null;
    },
  };
}
