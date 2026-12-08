/** What a keyboard shortcut of the library does. */
export type ShortcutAction =
  "add" | "search" | "shelf" | "list" | "stats" | "help";

/** The shortcuts, in the order the help lists them: the key and what it does. */
export const SHORTCUTS: readonly { key: string; action: ShortcutAction }[] = [
  { key: "n", action: "add" },
  { key: "/", action: "search" },
  { key: "1", action: "shelf" },
  { key: "2", action: "list" },
  { key: "3", action: "stats" },
  { key: "?", action: "help" },
];

/** The part of a key event the matching needs (so it can be tested without a browser). */
export type ShortcutEvent = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  isComposing: boolean;
  /** Where the key was pressed. */
  target: { tagName: string; isContentEditable: boolean } | null;
};

/** Whether a key pressed there is text being typed, which a shortcut must never take. */
function isTyping(target: ShortcutEvent["target"]): boolean {
  if (!target) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

/**
 * Says which shortcut a key press is, if any. A single plain key does it: nothing with
 * Ctrl, Cmd or Alt (those belong to the browser, the system and the Alt+arrow reordering of
 * the shelf), nothing while typing in a field or composing text, and never the arrow keys.
 *
 * @param event - The key event.
 * @returns The action, or `null` when the key is not a shortcut.
 */
export function shortcutFor(event: ShortcutEvent): ShortcutAction | null {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) {
    return null;
  }
  if (isTyping(event.target)) return null;
  return (
    SHORTCUTS.find((shortcut) => shortcut.key === event.key)?.action ?? null
  );
}
