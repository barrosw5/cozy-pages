"use client";

import { useLocale, useTranslations } from "next-intl";
import { RatingStars } from "@/components/shared/RatingStars";
import type { Book } from "@/lib/books";
import { formatDay } from "@/lib/reading";
import { BookCover } from "./BookCover";

/**
 * The list page: one row per book, with the title and the author on the left and the
 * cover on the right. A book she has read also shows when she started and finished it and
 * her rating (nothing else has them). A row opens the book. It only shows what it is given.
 */
export function BookListSheet({
  books,
  pendingIds,
  seriesNames,
  onOpen,
  emptyMessage,
}: {
  books: Book[];
  /** The books with a change the server has not accepted yet. */
  pendingIds?: ReadonlySet<string>;
  /** The name of each collection, by id. */
  seriesNames?: ReadonlyMap<string, string>;
  onOpen: (id: string) => void;
  /** What to say when there is no book to show. */
  emptyMessage: string;
}) {
  const t = useTranslations("Library");
  const locale = useLocale();

  if (books.length === 0) {
    return (
      <p role="status" className="p-6 text-center font-serif italic text-muted">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="mx-auto flex w-full max-w-3xl flex-col">
      {books.map((book) => {
        const collection = book.seriesId
          ? seriesNames?.get(book.seriesId)
          : undefined;
        const finished = book.status === "read";
        return (
          <li
            key={book.id}
            data-book-id={book.id}
            className="border-b border-border last:border-b-0"
          >
            <button
              type="button"
              onClick={() => onOpen(book.id)}
              className="flex min-h-28 w-full items-center gap-4 rounded-card px-2 py-3 text-left transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none md:gap-8 md:px-4"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="font-serif text-xl font-bold leading-tight">
                  {book.title}
                </span>
                <span className="font-serif italic text-muted">
                  {book.authors.length > 0
                    ? book.authors.join(", ")
                    : t("noAuthor")}
                </span>
                {collection && (
                  <span className="font-sans text-sm text-muted">
                    {book.volume !== undefined
                      ? t("seriesVolume", {
                          series: collection,
                          volume: book.volume,
                        })
                      : collection}
                  </span>
                )}
                {!finished && (
                  <span className="font-sans text-xs text-muted">
                    {t(`status.${book.status}`)}
                    {pendingIds?.has(book.id) && ` · ${t("notSyncedYet")}`}
                  </span>
                )}
                {finished && (
                  <span className="mt-1 flex flex-col gap-1 font-sans text-sm text-muted">
                    {(book.startedAt || book.finishedAt) && (
                      <span>
                        {book.startedAt && formatDay(book.startedAt, locale)}
                        {book.startedAt && book.finishedAt && " – "}
                        {book.finishedAt && formatDay(book.finishedAt, locale)}
                      </span>
                    )}
                    <RatingStars rating={book.rating} />
                    {pendingIds?.has(book.id) && (
                      <span className="text-xs">{t("notSyncedYet")}</span>
                    )}
                  </span>
                )}
              </span>
              <span aria-hidden="true" className="w-16 shrink-0 md:w-20">
                <BookCover book={book} small />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
