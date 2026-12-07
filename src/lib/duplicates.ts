import type { Book } from "./books";
import { normalizeText } from "./filterBooks";
import { toIsbn13 } from "./isbn";

/**
 * Finds a book she already has that looks like the one she is adding: the same
 * ISBN (in either form), or the same title and first author (ignoring accents and capitals).
 *
 * Two books with the same title and author are still different books when they are
 * different volumes of a series ("Haikyuu!!" 1 and 2) or have different ISBNs (two editions),
 * so a title match only counts when nothing tells them apart.
 *
 * @param books - Her books.
 * @param candidate - The book being added: its ISBN, title, authors and volume, whatever is known.
 * @returns The book she already has, or `undefined`.
 */
export function findDuplicate(
  books: readonly Book[],
  candidate: {
    isbn?: string;
    title?: string;
    authors?: readonly string[];
    volume?: number;
  },
): Book | undefined {
  const isbn = candidate.isbn ? toIsbn13(candidate.isbn) : null;
  const title = normalizeText(candidate.title ?? "");
  const author = normalizeText(candidate.authors?.[0] ?? "");
  return books.find((book) => {
    const bookIsbn = book.isbn ? toIsbn13(book.isbn) : null;
    if (isbn && bookIsbn === isbn) return true;
    if (
      title === "" ||
      normalizeText(book.title) !== title ||
      normalizeText(book.authors[0] ?? "") !== author
    ) {
      return false;
    }
    // Same title and author: told apart by the volume, or by the ISBN, when both are known.
    const otherVolume =
      candidate.volume !== undefined &&
      book.volume !== undefined &&
      candidate.volume !== book.volume;
    const otherIsbn = isbn !== null && bookIsbn !== null && isbn !== bookIsbn;
    return !otherVolume && !otherIsbn;
  });
}
