"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { Wordmark } from "@/components/shared/Wordmark";
import { Link } from "@/i18n/navigation";
import type { BookPatch } from "@/lib/books";
import { demoBooksForLocale } from "@/lib/demoBooks";
import { positionForShelfMove } from "@/lib/sortBooks";
import { Library } from "./Library";

/**
 * "Try it": the real library with sample books and no account. Everything works
 * (the sheets, the menu, status, dragging books), but nothing is saved: a reload starts again.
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
    const position = positionForShelfMove(books, id, toIndex);
    if (position !== null) update(id, { position });
  };

  return (
    <Library
      books={books}
      onUpdateBook={update}
      onMoveBook={move}
      detailsHref={null}
      embedded={embedded}
      notice={embedded ? undefined : t("demo.notice")}
      account={
        embedded ? undefined : (
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-card focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Wordmark nameClassName="max-sm:sr-only" />
            </Link>
            <Link
              href="/login"
              className="flex min-h-11 items-center rounded-card bg-accent px-3 font-sans text-sm font-medium text-accent-foreground shadow-lg focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t("nav.signIn")}
            </Link>
            <LanguageToggle />
          </div>
        )
      }
    />
  );
}
