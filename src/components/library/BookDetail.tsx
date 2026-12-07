"use client";

import { useTranslations } from "next-intl";
import { RatingStars } from "@/components/shared/RatingStars";
import { Link } from "@/i18n/navigation";
import { bookStatusSchema, type Book, type BookStatus } from "@/lib/books";

/**
 * The open book's card: title, authors, year, synopsis, her rating and notes,
 * with a way to change its status, a link to its own page and, when she is
 * ordering the shelf, buttons to move it earlier or later. The cover is not
 * here: it is the book itself (in 3D) or the picture beside the card (in the grid).
 */
export function BookDetail({
  book,
  onClose,
  onStatus,
  pending = false,
  reorder,
}: {
  book: Book;
  onClose: () => void;
  /** Called when she picks another status. Without it the status is only shown. */
  onStatus?: (status: BookStatus) => void;
  /** Whether a change to this book has not reached the server yet. */
  pending?: boolean;
  /** Buttons to move the book in her own order. Leave out when the order cannot be changed now. */
  reorder?: {
    canMoveEarlier: boolean;
    canMoveLater: boolean;
    onMove: (direction: -1 | 1) => void;
  };
}) {
  const t = useTranslations("Library");
  const facts = [
    book.publishedYear !== undefined
      ? t("year", { year: book.publishedYear })
      : null,
    book.pageCount !== undefined ? t("pages", { count: book.pageCount }) : null,
  ].filter(Boolean);
  const button =
    "min-h-11 rounded-card px-3 font-sans text-sm focus-visible:ring-2 focus-visible:ring-accent";

  return (
    <article
      aria-label={t("details", { title: book.title })}
      className="flex max-h-full animate-open flex-col gap-3 overflow-y-auto rounded-card border border-border bg-surface p-4 shadow-xl md:p-6"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-serif text-2xl font-bold leading-tight">
          {book.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className={`${button} shrink-0 text-muted hover:text-foreground`}
        >
          {t("closeBook")}
        </button>
      </div>
      <p className="font-serif italic text-muted">
        {book.authors.length > 0 ? book.authors.join(", ") : t("noAuthor")}
      </p>
      {facts.length > 0 && (
        <p className="font-sans text-sm text-muted">{facts.join(" · ")}</p>
      )}
      <RatingStars rating={book.rating} />
      {onStatus ? (
        <div
          role="radiogroup"
          aria-label={t("changeStatus")}
          className="flex flex-wrap gap-2"
        >
          {bookStatusSchema.options.map((status) => (
            <label
              key={status}
              className="flex min-h-11 cursor-pointer items-center rounded-card border border-border px-3 font-sans text-sm has-checked:border-accent has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent"
            >
              <input
                type="radio"
                name={`status-${book.id}`}
                value={status}
                checked={book.status === status}
                onChange={() => onStatus(status)}
                className="sr-only"
              />
              {t(`status.${status}`)}
            </label>
          ))}
        </div>
      ) : (
        <p className="w-fit rounded-card bg-accent px-2 py-1 font-sans text-xs font-medium text-accent-foreground">
          {t(`status.${book.status}`)}
        </p>
      )}
      {pending && (
        <p role="status" className="font-sans text-xs text-muted">
          {t("notSyncedYet")}
        </p>
      )}
      {book.genres && book.genres.length > 0 && (
        <p className="font-sans text-sm text-muted">
          <span className="sr-only">{t("genres")}: </span>
          {book.genres.join(" · ")}
        </p>
      )}
      {book.synopsis !== undefined && (
        <p className="line-clamp-6 font-serif">
          <span className="sr-only">{t("synopsis")}: </span>
          {book.synopsis}
        </p>
      )}
      {book.notes !== undefined && (
        <p className="border-l-2 border-wood pl-3 font-serif italic">
          <span className="sr-only">{t("notes")}: </span>
          {book.notes}
        </p>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <Link
          href={`/books/${encodeURIComponent(book.id)}`}
          className={`${button} flex items-center bg-accent font-medium text-accent-foreground`}
        >
          {t("seeDetails")}
        </Link>
        {reorder && (
          <>
            <button
              type="button"
              disabled={!reorder.canMoveEarlier}
              onClick={() => reorder.onMove(-1)}
              className={`${button} border border-border hover:bg-background disabled:opacity-50`}
            >
              {t("moveEarlier")}
            </button>
            <button
              type="button"
              disabled={!reorder.canMoveLater}
              onClick={() => reorder.onMove(1)}
              className={`${button} border border-border hover:bg-background disabled:opacity-50`}
            >
              {t("moveLater")}
            </button>
          </>
        )}
      </div>
    </article>
  );
}
