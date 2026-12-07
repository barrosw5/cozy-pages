"use client";

import { useSyncExternalStore } from "react";

function subscribe(listener: () => void): () => void {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

/**
 * Whether the device has a connection, as the browser reports it. (A device
 * can say it is online and still not reach the server: the app never depends
 * on this, it only uses it to tell her where she stands.)
 *
 * @returns `true` while the browser says it is online. Always `true` on the server.
 */
export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
}
