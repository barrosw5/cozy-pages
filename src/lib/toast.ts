/** What a brief message tells. */
export type ToastKind = "saved" | "savedOffline" | "added" | "addedOffline";

/** One message on screen: `id` changes with every message, so the same one twice shows again. */
export type ToastMessage = { id: number; kind: ToastKind };

/** How long a message stays (ms): long enough to read a word or two, short enough to get out of the way. */
export const TOAST_MS = 2600;

let current: ToastMessage | null = null;
let counter = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

/**
 * Shows a brief message that confirms something she did (a book was saved). It
 * hides by itself; a failure is not a toast (see `writeErrors`: it stays until she reads it).
 *
 * @param kind - What to say.
 */
export function showToast(kind: ToastKind): void {
  clearTimeout(timer);
  current = { id: ++counter, kind };
  timer = setTimeout(dismissToast, TOAST_MS);
  emit();
}

/** Hides the message now. */
export function dismissToast(): void {
  clearTimeout(timer);
  current = null;
  emit();
}

/** The message on screen, or `null`. */
export function getToast(): ToastMessage | null {
  return current;
}

/**
 * Calls `listener` whenever the message changes.
 *
 * @returns A function that stops listening.
 */
export function subscribeToast(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Picks the message for a save: if the device has no connection the change is
 * kept on the device and sent later, and the message says so (it is the truth).
 *
 * @param kind - `"saved"` (a change) or `"added"` (a new book).
 * @param online - Whether the device has a connection.
 */
export function savedKind(kind: "saved" | "added", online: boolean): ToastKind {
  return online ? kind : kind === "saved" ? "savedOffline" : "addedOffline";
}
