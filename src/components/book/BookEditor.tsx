"use client";

import { LanguageToggle } from "@/components/shared/LanguageToggle";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { bookToFormValues } from "@/lib/bookForm";
import type { Book, BookPatch } from "@/lib/books";
import { BookCover } from "../library/BookCover";
import { BookForm } from "./BookForm";
import { DeleteBook } from "./DeleteBook";

/**
 * What the page of one book shows: its cover and a form with every field, a
 * way to delete it, or a message when the book is loading, cannot be read or
 * is not in the library. It only shows data and sends events.
 */
export function BookEditor({
  state,
  book,
  saved,
  onSave,
  onDelete,
  onCancel,
}: {
  state: "loading" | "failed" | "ready";
  /** The book, or `null` when it is not in the library. */
  book: Book | null;
  /** Whether the last change was saved. */
  saved: boolean;
  onSave: (patch: BookPatch) => void;
  onDelete: () => void;
  onCancel: () => void;
}) {
  const t = useTranslations("Book");
  const library = useTranslations("Library");

  const back = (
    <Link
      href="/library"
      className="w-fit rounded-card font-sans text-sm text-muted underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
    >
      {t("back")}
    </Link>
  );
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
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        {back}
        <LanguageToggle />
      </div>
      <h1 className="font-serif text-3xl font-bold leading-tight">
        {t("editTitle", { title: book.title })}
      </h1>
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <div className="mx-auto w-40 shrink-0 md:mx-0 md:w-56">
          <BookCover book={book} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <BookForm
            // A new form when another book is opened.
            key={book.id}
            initial={bookToFormValues(book)}
            submitLabel={t("save")}
            onSave={onSave}
            onCancel={onCancel}
          />
          {saved && (
            <p role="status" className="font-sans text-sm text-muted">
              {t("saved")}
            </p>
          )}
          <DeleteBook title={book.title} onDelete={onDelete} />
        </div>
      </div>
    </main>
  );
}
