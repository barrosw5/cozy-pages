"use client";

import { useEffect, useRef } from "react";
import { backStack } from "@/lib/backStack";

/**
 * Ties something that opens over the page (a sheet, a dialog, a menu, the open book) to the back
 * button and the back gesture: while it is open, going back closes it instead of leaving the app.
 * See `lib/backStack`.
 *
 * @param open - Whether it is open now.
 * @param close - Closes it (the latest one is used, so it can change between renders).
 */
export function useBackClose(open: boolean, close: () => void): void {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    // The stack starts listening on the first page that can open something, so an entry left by a
    // reload is skipped even before anything opens.
    const stack = backStack();
    if (!open || !stack) return;
    return stack.push(() => latest.current());
  }, [open]);
}
