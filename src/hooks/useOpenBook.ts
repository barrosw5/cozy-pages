"use client";

import { useState } from "react";

/**
 * Which book is open on a shelf (at most one). Choosing the open book again
 * closes it.
 *
 * @param initialId - The book that starts open, if any.
 */
export function useOpenBook(initialId: string | null = null): {
  openId: string | null;
  toggle: (id: string) => void;
  close: () => void;
} {
  const [openId, setOpenId] = useState<string | null>(initialId);
  return {
    openId,
    toggle: (id) => setOpenId((current) => (current === id ? null : id)),
    close: () => setOpenId(null),
  };
}
