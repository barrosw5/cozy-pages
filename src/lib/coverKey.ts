import type { Book } from "./books";
import { coverSource } from "./cover";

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
    .map((book) => {
      const source = coverSource(book) ?? "";
      // A picture from her device is long: its size and last characters tell a changed one apart.
      return `${book.id}:${source.length > 300 ? `${source.length}${source.slice(-24)}` : source}`;
    })
    .sort()
    .join("|");
}
