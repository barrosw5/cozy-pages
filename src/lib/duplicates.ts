import type { Book } from "./books";
import { normalizeText } from "./filterBooks";
import { toIsbn13 } from "./isbn";

/**
 * Finds a book she already has that looks like the one she is adding: the same
 * ISBN (in either form), or the same title and first author (ignoring accents and capitals).
 *
 * @param books - Her books.
 * @param candidate - The book being added: its ISBN, title and authors, whatever is known.
 * @returns The book she already has, or `undefined`.
 */
export function findDuplicate(
  books: readonly Book[],
  candidate: { isbn?: string; title?: string; authors?: readonly string[] },
): Book | undefined {
  const isbn = candidate.isbn ? toIsbn13(candidate.isbn) : null;
  const title = normalizeText(candidate.title ?? "");
  const author = normalizeText(candidate.authors?.[0] ?? "");
  return books.find((book) => {
    if (isbn && book.isbn && toIsbn13(book.isbn) === isbn) return true;
    return (
      title !== "" &&
      normalizeText(book.title) === title &&
      normalizeText(book.authors[0] ?? "") === author
    );
  });
}
