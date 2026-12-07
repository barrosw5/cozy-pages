"use client";

import { useParams } from "next/navigation";
import { useSharedWishlist } from "@/hooks/useSharedWishlist";
import { SharedWishlistView } from "./SharedWishlistView";

/**
 * The public page of a shared wishlist (`/w/<id>`): it reads the id from the
 * address, follows the wishlist in real time and shows it. No sign-in.
 */
export function SharedWishlistPage() {
  const params = useParams<{ id: string }>();
  const state = useSharedWishlist(params.id);
  return <SharedWishlistView state={state} />;
}
