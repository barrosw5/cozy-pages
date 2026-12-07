"use client";

import { useTranslations } from "next-intl";
import { useMagneticTilt } from "@/hooks/useMagneticTilt";
import type { Book } from "@/lib/books";
import { BookCover } from "./BookCover";

/**
 * A book as a card: its cover, title, authors and status. With a mouse, it
 * tilts and moves a little towards the pointer (the "magnetic" hover). It is a
 * button that opens the book.
 */
export function BookCard({
  book,
  pending = false,
  onOpen,
}: {
  book: Book;
  /** Whether a change to this book has not reached the server yet. */
  pending?: boolean;
  /** Called when the card is chosen. Without it the card is only shown, not a button. */
  onOpen?: () => void;
}) {
  const t = useTranslations("Library");
  const magnet = useMagneticTilt();

  return (
    <article
      onPointerMove={magnet.onPointerMove}
      onPointerLeave={magnet.onPointerLeave}
      className="magnetic flex flex-col gap-2"
    >
      {/* The cover is a bigger target for the mouse; the title below is the real button. */}
      <div aria-hidden="true" onClick={onOpen} className="cursor-pointer">
        <BookCover book={book} />
      </div>
      <h3 className="font-serif text-base font-bold leading-tight">
        {onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            className="rounded-card text-left focus-visible:ring-2 focus-visible:ring-accent"
          >
            {book.title}
          </button>
        ) : (
          // A card that cannot be opened (a friend's view of the wishlist) is just text.
          book.title
        )}
      </h3>
      <p className="font-serif text-sm italic text-muted">
        {book.authors.length > 0 ? book.authors.join(", ") : t("noAuthor")}
      </p>
      <p className="font-sans text-xs text-muted">
        {t(`status.${book.status}`)}
        {pending && ` · ${t("notSyncedYet")}`}
      </p>
    </article>
  );
}
