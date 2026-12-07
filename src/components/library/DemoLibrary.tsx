"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Book, BookPatch } from "@/lib/books";
import { demoBooks } from "@/lib/demoBooks";
import { positionForMove, sortBooks } from "@/lib/sortBooks";
import { Library } from "./Library";

/**
 * "Try it": the real library with sample books and no account. Everything works
 * (search, views, status, dragging books), but nothing is saved: a reload starts again.
 */
export function DemoLibrary({
  initialBooks = demoBooks,
}: {
  initialBooks?: Book[];
}) {
  const t = useTranslations("Home");
  const [books, setBooks] = useState(initialBooks);

  const update = (id: string, patch: BookPatch) =>
    setBooks((list) =>
      list.map((book) => (book.id === id ? { ...book, ...patch } : book)),
    );
  const move = (id: string, toIndex: number) =>
    setBooks((list) => {
      const position = positionForMove(sortBooks(list, "custom"), id, toIndex);
      return position === null
        ? list
        : list.map((book) => (book.id === id ? { ...book, position } : book));
    });

  const link =
    "flex min-h-11 items-center rounded-card px-3 font-sans text-sm focus-visible:ring-2 focus-visible:ring-accent";
  return (
    <Library
      books={books}
      onUpdateBook={update}
      onMoveBook={move}
      detailsHref={null}
      notice={t("demo.notice")}
      trailing={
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
        </>
      }
    />
  );
}
