"use client";

import { useSyncExternalStore } from "react";

function subscribe(listener: () => void): () => void {
  window.addEventListener("popstate", listener);
  return () => window.removeEventListener("popstate", listener);
}

/**
 * The id of the book whose page is open, read from the address in the browser
 * (`/<language>/books/<id>`), not from what Next sent with the page. Offline,
 * a book that was never opened is served the page that was kept for any book,
 * and only the address says which book she asked for.
 *
 * @returns The id, or an empty text on the server.
 */
export function useBookId(): string {
  return useSyncExternalStore(
    subscribe,
    () =>
      decodeURIComponent(
        window.location.pathname.split("/").filter(Boolean).pop() ?? "",
      ),
    () => "",
  );
}
