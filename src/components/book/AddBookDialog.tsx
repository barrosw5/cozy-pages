"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { useBookForm } from "@/hooks/useBookForm";
import type { LibraryBooks } from "@/hooks/useLibraryBooks";
import { Link } from "@/i18n/navigation";
import {
  EMPTY_BOOK_FORM,
  lookupToFormValues,
  lookupToWishlistBook,
} from "@/lib/bookForm";
import { findDuplicate } from "@/lib/duplicates";
import { spineColorForCover } from "@/lib/spineColorFor";
import { savedKind, showToast } from "@/lib/toast";
import { BookFields } from "./BookForm";
import { BookFinder } from "./BookFinder";

/**
 * "Register book": a dialog over the shelf to add a book. She can find the book by name (choosing
 * one replaces what is in the form) or by ISBN or camera (which fills in the form without replacing
 * what she typed), or fill the form by hand. It warns when she already has the book, and when she
 * saves it closes, with the new book on the shelf. It is only built while it is open, so the form
 * always starts empty. The library's data and actions come in from the page (which already follows
 * the library), so a second subscription is never started.
 */
export function AddBookDialog({
  books,
  demo,
  add,
  update,
  series,
  saveSeries,
  onClose,
}: Pick<
  LibraryBooks,
  "books" | "demo" | "add" | "update" | "series" | "saveSeries"
> & { onClose: () => void }) {
  const t = useTranslations("Book");
  // The cover that the lookup put in the form, so choosing another one may replace it
  // (but a cover she typed herself is never replaced).
  const [suggestedCover, setSuggestedCover] = useState("");

  const form = useBookForm(EMPTY_BOOK_FORM, (value) => {
    const id = add({ ...value, title: value.title ?? "" });
    if (!id) return;
    // The spine takes the colour of the cover, once, and the book keeps it (so it works offline).
    if (value.coverImage || value.coverUrl) {
      void spineColorForCover(value).then((spineColor) => {
        if (spineColor) update(id, { spineColor });
      });
    }
    // A brief confirmation, then the shelf, where the new book is.
    showToast(savedKind("added", navigator.onLine));
    onClose();
  });

  // The demo books are not hers, so they never count as duplicates.
  const duplicate = findDuplicate(demo ? [] : books, {
    isbn: form.values.isbn,
    title: form.values.title,
    authors: [form.values.authors.split(",")[0] ?? ""],
    volume: /^[0-9]+$/.test(form.values.volume.trim())
      ? Number(form.values.volume)
      : undefined,
  });

  return (
    <Modal title={t("newTitle")} onClose={onClose} wide>
      <BookFinder
        onChoose={(result) => {
          // The book she chose from the list takes the place of whatever was in the form.
          form.replace({ ...EMPTY_BOOK_FORM, ...lookupToFormValues(result) });
          setSuggestedCover(result.covers[0]?.url ?? "");
        }}
        onWishlist={(result) => {
          // The demo books are not hers, so they never count as duplicates.
          const owned = findDuplicate(demo ? [] : books, {
            isbn: result.isbn,
            title: result.title,
            authors: result.authors,
          });
          if (owned) return "duplicate";
          const input = lookupToWishlistBook(result);
          const id = add(input);
          if (id && input.coverUrl) {
            void spineColorForCover(input).then((spineColor) => {
              if (spineColor) update(id, { spineColor });
            });
          }
          return "added";
        }}
        onFound={(result) => {
          form.fillEmpty(lookupToFormValues(result));
          setSuggestedCover(result.covers[0]?.url ?? "");
        }}
        onPickCover={(url) => {
          if (
            form.values.coverUrl === "" ||
            form.values.coverUrl === suggestedCover
          ) {
            form.change("coverUrl", url);
          }
          setSuggestedCover(url);
        }}
      />
      {duplicate && (
        <p
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-surface p-3 font-serif"
        >
          {t("duplicate.warning", { title: duplicate.title })}
          <Link
            href={`/books/${encodeURIComponent(duplicate.id)}`}
            className={buttonStyles.outline}
          >
            {t("duplicate.open")}
          </Link>
        </p>
      )}
      <BookFields
        form={form}
        submitLabel={t("add")}
        seriesTools={{ series, books: demo ? [] : books, onCreate: saveSeries }}
        onCancel={onClose}
      />
    </Modal>
  );
}
