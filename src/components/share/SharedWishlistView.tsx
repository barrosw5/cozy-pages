"use client";

import { useTranslations } from "next-intl";
import { BookGrid } from "@/components/library/BookGrid";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { Wordmark } from "@/components/shared/Wordmark";
import { Link } from "@/i18n/navigation";
import type { SharedWishlist } from "@/lib/repo/shareRepository";
import { publicToBook } from "@/lib/share";

/**
 * What a friend sees when they open the link: the wishlist as a read-only grid
 * of covers, titles and authors, with no account and nothing private. It only shows
 * the state it is given; following the wishlist is `useSharedWishlist`.
 */
export function SharedWishlistView({ state }: { state: SharedWishlist }) {
  const t = useTranslations("Shared");
  const books =
    state.status === "ready"
      ? state.books
          .map(({ id, copy }) => publicToBook(id, copy))
          .sort((a, b) => a.title.localeCompare(b.title))
      : [];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 md:p-8">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/?home"
          className="rounded-card focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Wordmark />
        </Link>
        <LanguageToggle />
      </div>
      <h1 className="font-serif text-4xl font-bold leading-tight text-balance">
        {t("title")}
      </h1>
      <div aria-hidden="true" className="foil-rule" />

      {state.status === "loading" && (
        <p role="status" className="font-serif italic text-muted">
          {t("loading")}
        </p>
      )}
      {state.status === "failed" && (
        <p role="alert" className="font-serif text-danger">
          {t("failed")}
        </p>
      )}
      {state.status === "missing" && (
        <p role="alert" className="font-serif text-lg">
          {t("missing")}
        </p>
      )}
      {state.status === "ready" && books.length === 0 && (
        <p role="status" className="font-serif italic text-muted">
          {t("empty")}
        </p>
      )}
      {state.status === "ready" && books.length > 0 && (
        <>
          <p role="status" className="font-sans text-sm text-muted">
            {t("count", { count: books.length })}
          </p>
          <h2 className="sr-only">{t("books")}</h2>
          <BookGrid books={books} compact />
        </>
      )}

      <p className="mt-auto font-sans text-sm text-muted">
        {t("footer")}{" "}
        <Link
          href="/?home"
          className="underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("footerLink")}
        </Link>
      </p>
    </main>
  );
}
