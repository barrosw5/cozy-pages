"use client";

import { useTranslations } from "next-intl";
import { useMagneticTilt } from "@/hooks/useMagneticTilt";
import type { Book } from "@/lib/books";
import { BookCover } from "./BookCover";

/**
 * A book as a card: its cover, title, authors and status. With a mouse, it
 * tilts and moves a little towards the pointer (the "magnetic" hover).
 */
export function BookCard({ book }: { book: Book }) {
  const t = useTranslations("Library");
  const magnet = useMagneticTilt();

  return (
    <article
      onPointerMove={magnet.onPointerMove}
      onPointerLeave={magnet.onPointerLeave}
      className="magnetic flex flex-col gap-2"
    >
      <BookCover book={book} />
      <h3 className="font-serif text-base font-bold leading-tight">
        {book.title}
      </h3>
      <p className="font-serif text-sm italic text-muted">
        {book.authors.length > 0 ? book.authors.join(", ") : t("noAuthor")}
      </p>
      <p className="font-sans text-xs text-muted">
        {t(`status.${book.status}`)}
      </p>
    </article>
  );
}
