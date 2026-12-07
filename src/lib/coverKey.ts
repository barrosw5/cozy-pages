import type { Book } from "./books";

/**
 * A text that changes only when the set of covers changes (a book added or
 * removed, or a different cover image), never when the books are only put in
 * another order. The 3D scene reloads its textures, and hides itself while it
 * does, whenever this changes, so moving a book must not change it.
 *
 * @param books - The books, in any order.
 * @returns The key.
 */
export function coverKey(books: readonly Book[]): string {
  return books
    .map((book) => `${book.id}:${book.coverUrl ?? ""}`)
    .sort()
    .join("|");
}
