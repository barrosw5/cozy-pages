import type { Book } from "./books";

/**
 * The picture to show for a book's cover: the one she chose from her device if
 * there is one, otherwise the address found by the lookup or typed in.
 *
 * @param book - The book (only its cover fields are read).
 * @returns The image address (a data address or an `https` one), or `undefined` if the book has no cover.
 */
export function coverSource(
  book: Pick<Book, "coverImage" | "coverUrl">,
): string | undefined {
  return book.coverImage ?? book.coverUrl;
}
