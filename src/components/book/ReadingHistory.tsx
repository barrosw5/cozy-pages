"use client";

import { useLocale, useTranslations } from "next-intl";
import { RatingStars } from "@/components/shared/RatingStars";
import type { Book } from "@/lib/books";
import { formatDay } from "@/lib/reading";

/**
 * The earlier readings of a book, oldest first, and the button to read it
 * again. Reading again keeps the last reading here and starts a new one today.
 * It only shows data and sends the event.
 */
export function ReadingHistory({
  book,
  onReread,
}: {
  book: Pick<Book, "status" | "previousReadings">;
  /** Called when she wants to read the book again. */
  onReread: () => void;
}) {
  const t = useTranslations("Book.history");
  const locale = useLocale();
  const readings = book.previousReadings ?? [];
  // Only a finished book can be read again: one that is being read is not finished yet.
  const canReread = book.status === "read";
  if (readings.length === 0 && !canReread) return null;

  return (
    <section
      aria-labelledby="history-title"
      className="flex flex-col gap-3 border-t border-border pt-6"
    >
      <h2 id="history-title" className="font-serif text-2xl font-bold">
        {t("title")}
      </h2>
      {readings.length > 0 && (
        <ol className="flex flex-col gap-2">
          {readings.map((reading, index) => (
            <li
              key={index}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-card border border-border bg-surface p-3 font-serif"
            >
              <span className="font-sans text-sm font-medium">
                {t("reading", { n: index + 1 })}
              </span>
              <span className="font-sans text-sm text-muted">
                {reading.startedAt && formatDay(reading.startedAt, locale)}
                {reading.startedAt && reading.finishedAt && " – "}
                {reading.finishedAt && formatDay(reading.finishedAt, locale)}
                {!reading.startedAt && !reading.finishedAt && t("noDates")}
              </span>
              <RatingStars rating={reading.rating} />
              {reading.review && (
                <span className="basis-full italic">{reading.review}</span>
              )}
            </li>
          ))}
        </ol>
      )}
      {canReread && (
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={onReread}
            className="min-h-11 w-fit rounded-card border border-foreground px-4 font-sans text-sm font-medium transition-colors hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t("reread")}
          </button>
          <p className="font-sans text-sm text-muted">{t("rereadNote")}</p>
        </div>
      )}
    </section>
  );
}
