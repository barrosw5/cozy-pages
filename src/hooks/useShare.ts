"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getFirebase } from "@/lib/firebase";
import { createFirestoreShareRepository } from "@/lib/repo/firestoreShareRepository";
import type { Share } from "@/lib/repo/shareRepository";
import { useAuth } from "./useAuth";
import { useLibraryBooks } from "./useLibraryBooks";

/** What the share page needs to show. */
export type ShareView = {
  /** Her share, or `null` when she is not sharing. `undefined` while it is being read. */
  share: Share | null | undefined;
  /** How many books the wishlist has (the books a visitor would see). */
  count: number;
  /** Whether the library only holds the demo books (there is no wishlist of hers to share). */
  demo: boolean;
  /** Whether making or stopping the share is going on. */
  busy: boolean;
  /** Whether the last try to make or stop the share failed. */
  failed: boolean;
};

/**
 * Making and stopping the share of her wishlist, for the share page.
 * (Keeping the copies up to date is `useWishlistSync`, which runs wherever her books are.)
 *
 * @returns The state and `start` and `stop`.
 */
export function useShare() {
  const { state } = useAuth();
  const uid = state.status === "signedIn" ? state.user.uid : null;
  const { books, demo } = useLibraryBooks();
  const repository = useMemo(
    () => (uid ? createFirestoreShareRepository(getFirebase().db, uid) : null),
    [uid],
  );
  const [share, setShare] = useState<Share | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!repository) return;
    return repository.subscribeShare(setShare, () => setShare(null));
  }, [repository]);

  const start = useCallback(async () => {
    if (!repository) return;
    setBusy(true);
    setFailed(false);
    try {
      // The share is saved on the device at once; the page does not wait for the server.
      const { share: made, synced } = repository.create();
      synced.catch(() => setFailed(true));
      setShare(made);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }, [repository]);

  const stop = useCallback(async () => {
    if (!repository || !share) return;
    setBusy(true);
    setFailed(false);
    try {
      await repository.stop(share.id);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }, [repository, share]);

  return {
    view: {
      share,
      count: demo
        ? 0
        : books.filter((book) => book.status === "wishlist").length,
      demo,
      busy,
      failed,
    } satisfies ShareView,
    start,
    stop,
  };
}
