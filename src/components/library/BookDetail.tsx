"use client";

import { buttonStyles } from "@/components/ui/buttonStyles";
import { useLocale, useTranslations } from "next-intl";
import { RatingStars } from "@/components/shared/RatingStars";
import { StatusChips } from "@/components/shared/StatusChips";
import { isGenre } from "@/lib/genres";
import { Link } from "@/i18n/navigation";
import type { Book, BookStatus } from "@/lib/books";
import { formatDay } from "@/lib/reading";

/**
 * The open book's card, a short summary: title, authors, collection and number,
 * genres, her rating, status (with a way to change it), the dates when it is read, and
 * her notes, with a link to edit it. The cover is not here: it is the book itself in 3D.
 */
export function BookDetail({
  book,
  onClose,
  onStatus,
  pending = false,
  detailsHref,
  seriesName,
}: {
  book: Book;
  /** Called by the Close button. Without it there is no Close button. */
  onClose?: () => void;
  /** Called when she picks another status. Without it the status is only shown. */
  onStatus?: (status: BookStatus) => void;
  /** Whether a change to this book has not reached the server yet. */
  pending?: boolean;
  /** The name of the series the book belongs to, if it belongs to one. */
  seriesName?: string;
  /** Where "See details" goes. Defaults to the book's own page; `null` hides the link. */
  detailsHref?: string | null;
}) {
  const t = useTranslations("Library");
  const locale = useLocale();
  const genreNames = useTranslations("Genres");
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
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className={`${buttonStyles.quiet} shrink-0`}
          >
            {t("closeBook")}
          </button>
        )}
      </div>
      <p className="font-serif italic text-muted">
        {book.authors.length > 0 ? book.authors.join(", ") : t("noAuthor")}
      </p>
      {seriesName && (
        <p className="font-sans text-sm text-muted">
          {book.volume !== undefined
            ? t("seriesVolume", { series: seriesName, volume: book.volume })
            : seriesName}
        </p>
      )}
      <RatingStars rating={book.rating} />
      {onStatus ? (
        <StatusChips
          name={`status-${book.id}`}
          label={t("changeStatus")}
          value={book.status}
          onChange={onStatus}
        />
      ) : (
        <p className="w-fit rounded-card bg-accent px-2 py-1 font-sans text-xs font-medium text-accent-foreground">
          {t(`status.${book.status}`)}
        </p>
      )}
      {book.status === "read" && (book.startedAt || book.finishedAt) && (
        <p className="font-sans text-sm text-muted">
          {book.startedAt &&
            t("startedOn", { date: formatDay(book.startedAt, locale) })}
          {book.startedAt && book.finishedAt && " · "}
          {book.finishedAt &&
            t("finishedOn", { date: formatDay(book.finishedAt, locale) })}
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
          {book.genres
            .map((genre) => (isGenre(genre) ? genreNames(genre) : genre))
            .join(" · ")}
        </p>
      )}
      {book.notes !== undefined && (
        <p className="border-l-2 border-wood pl-3 font-serif italic">
          <span className="sr-only">{t("notes")}: </span>
          {book.notes}
        </p>
      )}
      {detailsHref !== null && (
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Link
            href={detailsHref ?? `/books/${encodeURIComponent(book.id)}`}
            className={`${button} flex items-center bg-accent font-medium text-accent-foreground`}
          >
            {t("editBook")}
          </Link>
        </div>
      )}
    </article>
  );
}
