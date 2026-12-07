"use client";

import { LanguageToggle } from "@/components/shared/LanguageToggle";

import { useTranslations } from "next-intl";
import { BackLink } from "@/components/ui/BackLink";
import { bookToFormValues } from "@/lib/bookForm";
import type { Book, BookPatch } from "@/lib/books";
import { BookForm } from "./BookForm";
import type { SeriesTools } from "./SeriesPicker";
import { DeleteBook } from "./DeleteBook";
import { ReadingHistory } from "./ReadingHistory";

/**
 * What the page of one book shows: its cover and a form with every field, a
 * way to delete it, or a message when the book is loading, cannot be read or
 * is not in the library. It only shows data and sends events.
 */
export function BookEditor({
  state,
  book,
  onSave,
  onDelete,
  onReread,
  onCancel,
  seriesTools,
}: {
  state: "loading" | "failed" | "ready";
  /** The book, or `null` when it is not in the library. */
  book: Book | null;
  onSave: (patch: BookPatch) => void;
  onDelete: () => void;
  /** Called when she starts reading the book again. */
  onReread: () => void;
  onCancel: () => void;
  /** Her series, to choose from. */
  seriesTools?: SeriesTools;
}) {
  const t = useTranslations("Book");
  const library = useTranslations("Library");

  const back = <BackLink href="/library">{t("back")}</BackLink>;
  const message = (text: string, role: "status" | "alert") => (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        {back}
        <LanguageToggle />
      </div>
      <p role={role} className="font-serif italic text-muted">
        {text}
      </p>
    </main>
  );

  if (state === "loading") return message(t("loading"), "status");
  if (state === "failed") return message(library("loadFailed"), "alert");
  if (!book) return message(t("notFound"), "alert");

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        {back}
        <LanguageToggle />
      </div>
      <h1 className="font-serif text-4xl font-bold leading-tight text-balance">
        {t("editTitle", { title: book.title })}
      </h1>
      <div aria-hidden="true" className="foil-rule" />
      <BookForm
        // A new form when another book is opened.
        key={book.id}
        initial={bookToFormValues(book)}
        submitLabel={t("save")}
        onSave={onSave}
        onCancel={onCancel}
        seriesTools={seriesTools}
        bookId={book.id}
      />
      <ReadingHistory book={book} onReread={onReread} />
      <DeleteBook title={book.title} onDelete={onDelete} />
    </main>
  );
}
