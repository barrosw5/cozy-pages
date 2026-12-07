"use client";

import { useState } from "react";
import { z } from "zod";
import { readStored, writeStored } from "@/lib/persisted";

/** The ways to show the library. */
export const libraryViewSchema = z.enum(["shelf", "carousel", "grid"]);
export type LibraryView = z.infer<typeof libraryViewSchema>;

/**
 * Which view of the library is showing, and a function to change it.
 *
 * @param initial - The view to start with.
 * @param persistKey - Where to keep the view on this device, so a reload or a change of
 *   language comes back to the same view. Leave out to keep nothing (the demo, the home page).
 */
export function useLibraryView(
  initial: LibraryView = "shelf",
  persistKey?: string,
): {
  view: LibraryView;
  setView: (view: LibraryView) => void;
} {
  const [view, setViewNow] = useState<LibraryView>(() =>
    persistKey ? readStored(persistKey, libraryViewSchema, initial) : initial,
  );
  return {
    view,
    setView: (next) => {
      setViewNow(next);
      if (persistKey) writeStored(persistKey, next);
    },
  };
}
