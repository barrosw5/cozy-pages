import { z } from "zod";

/** The choices of the theme switch. `system` follows the operating system. */
export const themeSchema = z.enum(["system", "light", "dark"]);
export type Theme = z.infer<typeof themeSchema>;

/** The `localStorage` key where the choice is remembered. */
export const THEME_STORAGE_KEY = "theme";

const listeners = new Set<() => void>();

/**
 * Turns an untrusted value (for example, what `localStorage` returned) into a theme.
 *
 * @param value Anything.
 * @returns The theme, or `system` when the value is not a valid one.
 */
export function parseTheme(value: unknown): Theme {
  const parsed = themeSchema.safeParse(value);
  return parsed.success ? parsed.data : "system";
}

/**
 * Reads the remembered theme. Safe to call where `localStorage` is missing or blocked.
 *
 * @returns The remembered theme, or `system`.
 */
export function readStoredTheme(): Theme {
  try {
    return parseTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

/**
 * Puts the theme on `<html>` as `data-theme`. `system` removes it, so the
 * operating system decides (see `color-scheme` in `globals.css`).
 *
 * @param theme The theme to show.
 */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

/**
 * Remembers the theme, shows it and tells the subscribers. A blocked
 * `localStorage` is ignored: the theme still applies until the page closes.
 *
 * @param theme The theme the person chose.
 */
export function storeTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage is blocked (private mode, for example).
  }
  applyTheme(theme);
  listeners.forEach((listener) => listener());
}

/**
 * Listens for theme changes made here or in another tab.
 *
 * @param listener Called after every change.
 * @returns A function that stops listening.
 */
export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
    applyTheme(readStoredTheme());
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Script that runs in `<head>` before the first paint, so the page never
 * flashes the wrong theme. It only forces `light` or `dark`; any other value
 * (or no access to the storage) leaves the system theme.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
