"use client";

import { useEffect, useState } from "react";
import { getFirebase } from "@/lib/firebase";
import { createFirestoreSharedWishlistReader } from "@/lib/repo/firestoreShareRepository";
import type { SharedWishlist } from "@/lib/repo/shareRepository";

/**
 * Follows a shared wishlist from the id in its link, in real time. It needs no
 * account: this is what a friend sees.
 *
 * @param shareId - The id in the link.
 * @returns What there is to show: loading, the books, a link that is wrong or was stopped, or a failure.
 */
export function useSharedWishlist(shareId: string): SharedWishlist {
  // The state is kept with the id it belongs to, so a new id starts from "loading" without resetting in an effect.
  const [known, setKnown] = useState<{
    id: string;
    state: SharedWishlist;
  } | null>(null);

  useEffect(
    () =>
      createFirestoreSharedWishlistReader(getFirebase().db).subscribe(
        shareId,
        (state) => setKnown({ id: shareId, state }),
      ),
    [shareId],
  );

  return known?.id === shareId ? known.state : { status: "loading" };
}
