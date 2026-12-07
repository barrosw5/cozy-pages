"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { useBookForm } from "@/hooks/useBookForm";
import { useLibraryBooks } from "@/hooks/useLibraryBooks";
import { BackLink } from "@/components/ui/BackLink";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { Link, useRouter } from "@/i18n/navigation";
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
 * The page to add a book. The form always starts empty: when she leaves the
 * page (saved or not) the form is thrown away, because the app keeps the pages
 * she has visited alive and she would find the last book's data waiting.
 */
export function NewBookPage() {
  const [session, setSession] = useState(0);
  // A new, empty form every time she leaves (the cleanup also runs when the kept page is hidden).
  useEffect(() => () => setSession((n) => n + 1), []);
  return <NewBookForm key={session} />;
}

/**
 * The form to add a book: find the book by name (choosing one replaces what is
 * in the form) or by ISBN or camera (which fills in the form without replacing what she
 * typed), or fill the form by hand. It warns when she already has the book, and
 * ends on the library, with the new book on the shelf.
 */
function NewBookForm() {
  const t = useTranslations("Book");
  const router = useRouter();
  const { books, demo, add, update, series, saveSeries } = useLibraryBooks();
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
    router.push("/library");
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
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <BackLink href="/library">{t("back")}</BackLink>
        <LanguageToggle />
      </div>
      <h1 className="font-serif text-4xl font-bold leading-tight text-balance">
        {t("newTitle")}
      </h1>
      <div aria-hidden="true" className="foil-rule" />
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
        onCancel={() => router.push("/library")}
      />
    </main>
  );
}
