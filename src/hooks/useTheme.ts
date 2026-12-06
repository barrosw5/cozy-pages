"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  applyTheme,
  readStoredTheme,
  storeTheme,
  subscribeTheme,
  type Theme,
} from "@/lib/theme";

/**
 * The theme choice (system, light or dark) and a function to change it.
 * The server renders `system`; the browser then reads the remembered choice.
 */
export function useTheme(): {
  theme: Theme;
  setTheme: (theme: Theme) => void;
} {
  const theme = useSyncExternalStore(
    subscribeTheme,
    readStoredTheme,
    () => "system" as const,
  );

  // React clears attributes on <html> when it remounts in development, so
  // show the remembered theme again. Does nothing in production.
  useLayoutEffect(() => applyTheme(readStoredTheme()), []);

  return { theme, setTheme: storeTheme };
}
