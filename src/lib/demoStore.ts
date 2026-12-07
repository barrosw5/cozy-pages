import type { BookPatch } from "./books";

/**
 * The changes made to the demo books, kept for the whole visit (not per screen),
 * so an edit made on a book's page is still there on the library page. Nothing
 * here is saved: a new visit starts from the original demo books.
 */
export type DemoChanges = {
  edits: Readonly<Record<string, BookPatch>>;
  gone: ReadonlySet<string>;
};

let changes: DemoChanges = { edits: {}, gone: new Set() };
const listeners = new Set<() => void>();

function set(next: DemoChanges) {
  changes = next;
  listeners.forEach((listener) => listener());
}

/** Follows the changes (for `useSyncExternalStore`). Returns a function that stops following. */
export function subscribeDemoChanges(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The changes made so far. The same object is returned until something changes. */
export function getDemoChanges(): DemoChanges {
  return changes;
}

/** Remembers a change to a demo book. */
export function editDemoBook(id: string, patch: BookPatch): void {
  set({
    ...changes,
    edits: { ...changes.edits, [id]: { ...changes.edits[id], ...patch } },
  });
}

/** Remembers that a demo book was deleted. */
export function removeDemoBook(id: string): void {
  set({ ...changes, gone: new Set(changes.gone).add(id) });
}

/** Forgets every change (for tests). */
export function resetDemoChanges(): void {
  set({ edits: {}, gone: new Set() });
}
