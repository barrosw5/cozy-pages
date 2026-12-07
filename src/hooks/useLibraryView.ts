"use client";

import { useState } from "react";
import { z } from "zod";

/** The ways to show the library. */
export const libraryViewSchema = z.enum(["shelf", "carousel", "grid"]);
export type LibraryView = z.infer<typeof libraryViewSchema>;

/**
 * Which view of the library is showing, and a function to change it.
 *
 * @param initial - The view to start with.
 */
export function useLibraryView(initial: LibraryView = "shelf"): {
  view: LibraryView;
  setView: (view: LibraryView) => void;
} {
  const [view, setView] = useState<LibraryView>(initial);
  return { view, setView };
}
