"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { usePagesField } from "@/hooks/usePagesField";
import type { Book, BookPatch } from "@/lib/books";

/** The open book's card: title, authors, status and what is known about it. */
export function BookDetail({
  book,
  onClose,
  onUpdate,
}: {
  book: Book;
  onClose: () => void;
  /** Called when something is edited. Without it the card is read-only. */
  onUpdate?: (patch: BookPatch) => void;
}) {
  const t = useTranslations("Library");
  const pages = usePagesField(book.pageCount, (pageCount) =>
    onUpdate?.({ pageCount }),
  );
  const pagesId = useId();
  const errorId = useId();

  return (
    <article
      aria-label={t("details", { title: book.title })}
      className="flex animate-open gap-4 rounded-card border border-border bg-surface p-4 shadow-xl md:p-6"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold leading-tight">
            {book.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 shrink-0 rounded-card px-3 font-sans text-sm text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t("closeBook")}
          </button>
        </div>
        <p className="font-serif italic text-muted">
          {book.authors.length > 0 ? book.authors.join(", ") : t("noAuthor")}
        </p>
        <p className="w-fit rounded-card bg-accent px-2 py-1 font-sans text-xs font-medium text-accent-foreground">
          {t(`status.${book.status}`)}
        </p>
        {book.genres && book.genres.length > 0 && (
          <p className="font-sans text-sm text-muted">
            <span className="sr-only">{t("genres")}: </span>
            {book.genres.join(" · ")}
          </p>
        )}
        <p className="font-sans text-sm text-muted">
          {[
            book.publishedYear !== undefined
              ? t("year", { year: book.publishedYear })
              : null,
            !onUpdate && book.pageCount !== undefined
              ? t("pages", { count: book.pageCount })
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {onUpdate && (
          <div className="flex flex-col gap-1 font-sans text-sm">
            <label htmlFor={pagesId} className="text-muted">
              {t("pagesLabel")}
            </label>
            <input
              id={pagesId}
              type="text"
              inputMode="numeric"
              value={pages.text}
              onChange={(event) => pages.change(event.target.value)}
              onBlur={pages.commit}
              onKeyDown={(event) => {
                if (event.key === "Enter") pages.commit();
              }}
              aria-invalid={pages.invalid}
              aria-describedby={pages.invalid ? errorId : undefined}
              className="min-h-11 w-32 rounded-card border border-border bg-background px-3 text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger"
            />
            {pages.invalid && (
              <p id={errorId} role="alert" className="text-danger">
                {t("pagesInvalid")}
              </p>
            )}
          </div>
        )}
        {book.notes !== undefined && (
          <p className="mt-2 border-l-2 border-wood pl-3 font-serif italic">
            <span className="sr-only">{t("notes")}: </span>
            {book.notes}
          </p>
        )}
      </div>
    </article>
  );
}
