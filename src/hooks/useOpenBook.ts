"use client";

import { useState } from "react";
import { useBackClose } from "./useBackClose";

/**
 * Which book is open on a shelf (at most one). Choosing the open book again
 * closes it, and so does the back button (the book goes back on the shelf).
 *
 * @param initialId - The book that starts open, if any.
 */
export function useOpenBook(initialId: string | null = null): {
  openId: string | null;
  toggle: (id: string) => void;
  close: () => void;
} {
  const [openId, setOpenId] = useState<string | null>(initialId);
  useBackClose(openId !== null, () => setOpenId(null));
  return {
    openId,
    toggle: (id) => setOpenId((current) => (current === id ? null : id)),
    close: () => setOpenId(null),
  };
}
