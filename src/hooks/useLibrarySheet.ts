"use client";

import { useState } from "react";
import { librarySheetSchema, type LibrarySheet } from "@/lib/librarySheet";
import { readStored, writeStored } from "@/lib/persisted";

/**
 * Which sheet of the library is showing, and a function to change it.
 *
 * @param initial - The sheet to start with.
 * @param persistKey - Where to keep it on this device, so a reload or a change of language comes
 *   back to the same sheet. Leave out to keep nothing (the demo, the home page). A value kept by an
 *   older version (the old "carousel" and "grid" views) is not a sheet and starts at `initial`.
 */
export function useLibrarySheet(
  initial: LibrarySheet = "shelf",
  persistKey?: string,
): { sheet: LibrarySheet; setSheet: (sheet: LibrarySheet) => void } {
  const [sheet, setNow] = useState<LibrarySheet>(() =>
    persistKey ? readStored(persistKey, librarySheetSchema, initial) : initial,
  );
  return {
    sheet,
    setSheet: (next) => {
      setNow(next);
      if (persistKey) writeStored(persistKey, next);
    },
  };
}
