import { useTranslations } from "next-intl";
import type { PointerEvent } from "react";
import type { GridDrag } from "@/hooks/useGridDrag";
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
  drag = null,
  onDragStart,
  compact = false,
}: {
  books: Book[];
  /** The books with a change the server has not accepted yet. */
  pendingIds?: ReadonlySet<string>;
  onOpen?: (id: string) => void;
  /** The card being dragged, if any: it follows the pointer and the card under it is highlighted. */
  drag?: GridDrag | null;
  /** Called when the pointer is pressed on a card, to start a drag. Leave out when cards cannot be dragged. */
  onDragStart?: (id: string, event: PointerEvent) => void;
  /** Fewer, smaller columns and no padding, to fit in a box on another page. */
  compact?: boolean;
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
        className={
          compact
            ? "grid grid-cols-2 gap-4 sm:grid-cols-3"
            : "grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 md:grid-cols-4 md:gap-6 md:p-8 lg:grid-cols-6"
        }
      >
        {books.map((book, index) => (
          <li
            key={book.id}
            data-book-id={book.id}
            onPointerDown={
              onDragStart && ((event) => onDragStart(book.id, event))
            }
            // A card that is being dragged is a picture of the book: no native image drag.
            onDragStart={(event) => event.preventDefault()}
            // A name for each book, so a search moves the cards that stay and fades the others.
            style={
              drag?.id === book.id
                ? {
                    transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.04)`,
                    pointerEvents: "none",
                  }
                : {
                    viewTransitionName: `book-${book.id}`,
                    // The first cards arrive one after the other, a little apart (the rest at once).
                    animationDelay: `${Math.min(index, 8) * 35}ms`,
                  }
            }
            className={`animate-rise rounded-card ${
              drag?.id === book.id
                ? "relative z-20 opacity-90 shadow-xl"
                : drag?.overId === book.id
                  ? "ring-2 ring-accent"
                  : ""
            } ${onDragStart ? "touch-manipulation select-none" : ""}`}
          >
            <BookCard
              book={book}
              pending={pendingIds?.has(book.id)}
              onOpen={onOpen && (() => onOpen(book.id))}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
