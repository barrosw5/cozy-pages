"use client";

import { buttonStyles } from "@/components/ui/buttonStyles";
import { useLocale, useTranslations } from "next-intl";
import { RatingStars } from "@/components/shared/RatingStars";
import { StatusChips } from "@/components/shared/StatusChips";
import { isGenre } from "@/lib/genres";
import { Link } from "@/i18n/navigation";
import type { Book, BookStatus } from "@/lib/books";
import { formatDay, progressPercent } from "@/lib/reading";

/**
 * The open book's card: title, authors, year, synopsis, her rating and notes,
 * with a way to change its status and a link to its own page. The cover is not
 * here: it is the book itself (in 3D) or the picture beside the card (in the grid).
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
  const progress = progressPercent(book);
  const genreNames = useTranslations("Genres");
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
      {facts.length > 0 && (
        <p className="font-sans text-sm text-muted">{facts.join(" · ")}</p>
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
      {book.status === "reading" && book.currentPage !== undefined && (
        <div className="flex flex-col gap-1">
          <p className="font-sans text-sm">
            {book.pageCount !== undefined
              ? t("progress", { page: book.currentPage, pages: book.pageCount })
              : t("progressPage", { page: book.currentPage })}
          </p>
          {progress !== null && (
            <progress
              aria-label={t("progressLabel")}
              value={progress}
              max={100}
              className="h-2 w-full accent-accent"
            />
          )}
        </div>
      )}
      {(book.startedAt || book.finishedAt) && (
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
      {book.synopsis !== undefined && (
        <p className="line-clamp-6 font-serif">
          <span className="sr-only">{t("synopsis")}: </span>
          {book.synopsis}
        </p>
      )}
      {book.review !== undefined && (
        <p className="font-serif">
          <span className="font-sans text-sm text-muted">{t("review")}: </span>
          {book.review}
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
            {t("seeDetails")}
          </Link>
        </div>
      )}
    </article>
  );
}
