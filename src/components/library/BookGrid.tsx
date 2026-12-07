import { useTranslations } from "next-intl";
import type { Book } from "@/lib/books";
import { BookCard } from "./BookCard";

/**
 * Books as a grid of cards: two columns on a phone, more on bigger screens.
 * Each card has a name for the browser's View Transitions, so searching glides
 * the cards that stay and fades the others.
 */
export function BookGrid({
  books,
  pendingIds,
  onOpen,
}: {
  books: Book[];
  /** The books with a change the server has not accepted yet. */
  pendingIds?: ReadonlySet<string>;
  onOpen?: (id: string) => void;
}) {
  const t = useTranslations("Library");

  if (books.length === 0) {
    return (
      <p className="p-6 text-center font-serif italic text-muted">
        {t("empty")}
      </p>
    );
  }

  return (
    <>
      <ul
        aria-label={t("gridLabel")}
        className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 md:grid-cols-4 md:gap-6 md:p-8 lg:grid-cols-6"
      >
        {books.map((book) => (
          <li
            key={book.id}
            // A name for each book, so a search moves the cards that stay and fades the others.
            style={{ viewTransitionName: `book-${book.id}` }}
          >
            <BookCard
              book={book}
              pending={pendingIds?.has(book.id)}
              onOpen={() => onOpen?.(book.id)}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
