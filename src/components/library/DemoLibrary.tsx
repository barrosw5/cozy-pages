"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { Link } from "@/i18n/navigation";
import type { BookPatch } from "@/lib/books";
import { demoBooksForLocale } from "@/lib/demoBooks";
import { positionForMove, sortBooks } from "@/lib/sortBooks";
import { Library } from "./Library";

/**
 * "Try it": the real library with sample books and no account. Everything works
 * (search, views, status, dragging books), but nothing is saved: a reload starts again.
 * `embedded` shows it inside the home page, as a window onto the app.
 */
export function DemoLibrary({ embedded = false }: { embedded?: boolean }) {
  const t = useTranslations("Home");
  const locale = useLocale();
  const [edits, setEdits] = useState<Record<string, BookPatch>>({});
  // The books come from the page language; the changes are kept by book id.
  const books = demoBooksForLocale(locale).map((book) => ({
    ...book,
    ...edits[book.id],
  }));

  const update = (id: string, patch: BookPatch) =>
    setEdits((now) => ({ ...now, [id]: { ...now[id], ...patch } }));
  const move = (id: string, toIndex: number) => {
    const position = positionForMove(sortBooks(books, "custom"), id, toIndex);
    if (position !== null) update(id, { position });
  };

  const link =
    "flex min-h-11 items-center rounded-card px-3 font-sans text-sm focus-visible:ring-2 focus-visible:ring-accent";
  return (
    <Library
      books={books}
      onUpdateBook={update}
      onMoveBook={move}
      detailsHref={null}
      embedded={embedded}
      notice={embedded ? undefined : t("demo.notice")}
      trailing={
        embedded ? undefined : (
          <>
            <Link
              href="/login"
              className={`${link} bg-accent font-medium text-accent-foreground`}
            >
              {t("nav.signIn")}
            </Link>
            <Link
              href="/"
              className={`${link} text-muted underline hover:text-foreground`}
            >
              {t("demo.back")}
            </Link>
            <LanguageToggle />
          </>
        )
      }
    />
  );
}
