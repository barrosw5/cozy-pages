/** Why a change to the library could not be kept. */
export type WriteError = "refused" | "failed";

let current: WriteError | null = null;
const listeners = new Set<() => void>();

function set(next: WriteError | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

/**
 * Remembers that the server did not accept a change (so the screen can say so
 * instead of the book quietly disappearing). Offline changes are not errors:
 * they wait and are sent later. Only a real refusal gets here.
 *
 * @param error - What the write failed with. A Firestore `permission-denied` means
 *   the database rules refused the change; anything else is a general failure.
 */
export function reportWriteError(error: unknown): void {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  set(
    code === "permission-denied" || code === "invalid-argument"
      ? "refused"
      : "failed",
  );
}

/** Follows the last write error (for `useSyncExternalStore`). Returns a function that stops following. */
export function subscribeWriteError(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The last write error that was not dismissed, or `null`. */
export function getWriteError(): WriteError | null {
  return current;
}

/** Forgets the error (she has seen it). */
export function dismissWriteError(): void {
  set(null);
}
