"use client";

import { useEffect, useRef } from "react";
import { shortcutFor, type ShortcutAction } from "@/lib/shortcuts";

/**
 * Runs the handler of a keyboard shortcut when its key is pressed anywhere on the page. It
 * does nothing while a dialog is open (the dialog has the keyboard then), and a key that
 * was already handled is left alone.
 *
 * @param handlers - What to do for each action; an action with no handler is not a shortcut here.
 */
export function useShortcuts(
  handlers: Partial<Record<ShortcutAction, () => void>>,
): void {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || document.querySelector("dialog[open]")) {
        return;
      }
      const target = event.target instanceof HTMLElement ? event.target : null;
      const action = shortcutFor({
        key: event.key,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        altKey: event.altKey,
        isComposing: event.isComposing,
        target,
      });
      const handler = action && latest.current[action];
      if (!handler) return;
      event.preventDefault();
      handler();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
