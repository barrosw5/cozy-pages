"use client";

import { useTranslations } from "next-intl";
import type { Book } from "@/lib/books";

/**
 * One button for every book. It is the real control behind the 3D picture:
 * hidden, it is still reachable by keyboard and screen reader, and the one
 * with focus shows as a small label at the bottom of the screen. Shown
 * (`visible`), it is a plain list of the books, for browsers with no 3D.
 */
export function BookList({
  books,
  openId,
  currentId = null,
  visible = false,
  onToggle,
  onFocusBook,
}: {
  books: Book[];
  openId: string | null;
  /** The book in the middle of the carousel, if any. */
  currentId?: string | null;
  visible?: boolean;
  onToggle: (id: string) => void;
  /** Called with the book that has keyboard focus, or `null` when focus leaves. */
  onFocusBook?: (id: string | null) => void;
}) {
  const t = useTranslations("Library");

  return (
    <ul className={visible ? "flex flex-col gap-2" : "contents"}>
      {books.map((book) => (
        <li
          key={book.id}
          data-book-id={book.id}
          className={
            visible
              ? undefined
              : "sr-only focus-within:not-sr-only focus-within:fixed focus-within:bottom-4 focus-within:left-1/2 focus-within:z-40 focus-within:-translate-x-1/2"
          }
        >
          <button
            type="button"
            aria-expanded={book.id === openId}
            aria-current={book.id === currentId ? "true" : undefined}
            onClick={() => onToggle(book.id)}
            onFocus={() => onFocusBook?.(book.id)}
            onBlur={() => onFocusBook?.(null)}
            className="min-h-11 rounded-card border border-border bg-surface px-4 text-left font-serif text-foreground shadow-lg focus-visible:ring-2 focus-visible:ring-accent"
          >
            {visible ? book.title : t("openBook", { title: book.title })}
          </button>
        </li>
      ))}
    </ul>
  );
}
