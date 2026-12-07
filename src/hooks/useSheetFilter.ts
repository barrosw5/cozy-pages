"use client";

import { useState } from "react";
import {
  ALL_BOOKS,
  sheetFilterSchema,
  type SheetFilter,
} from "@/lib/sheetFilter";
import { readStored, writeStored } from "@/lib/persisted";

/**
 * Which books a sheet shows, kept on this device.
 *
 * @param persistKey - Where to keep it, so a reload or a change of language comes back to the
 *   same choice. Leave out to keep nothing (the demo, the home page).
 * @param allowed - The kinds of filter this sheet has. A kept filter that is not among them
 *   (a wishlist filter on the shelf) starts at "all".
 * @returns The filter and a function to change it.
 */
export function useSheetFilter(
  persistKey: string | undefined,
  allowed: readonly SheetFilter["kind"][],
): { filter: SheetFilter; setFilter: (filter: SheetFilter) => void } {
  const [filter, setNow] = useState<SheetFilter>(() => {
    const kept = persistKey
      ? readStored(persistKey, sheetFilterSchema, ALL_BOOKS)
      : ALL_BOOKS;
    return allowed.includes(kept.kind) ? kept : ALL_BOOKS;
  });
  return {
    filter,
    setFilter: (next) => {
      setNow(next);
      if (persistKey) writeStored(persistKey, next);
    },
  };
}
