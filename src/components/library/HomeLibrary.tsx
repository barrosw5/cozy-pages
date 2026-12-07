"use client";

import { useTranslations } from "next-intl";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { useLibraryBooks } from "@/hooks/useLibraryBooks";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { Link } from "@/i18n/navigation";
import { Library } from "./Library";

/**
 * The page a signed-in person lands on: their library. While it is empty a
 * few demo books are shown, with a note saying so. If the library cannot be
 * read, it says so instead of showing the demo.
 */
export function HomeLibrary() {
  const t = useTranslations("Library");
  const { books, demo, loading, failed, pendingIds, update, move } =
    useLibraryBooks();

  if (loading) {
    return (
      <p role="status" className="p-6 text-center font-serif italic text-muted">
        {t("loading")}
      </p>
    );
  }

  if (failed) {
    return (
      <p role="alert" className="p-6 text-center font-serif italic text-danger">
        {t("loadFailed")}
      </p>
    );
  }

  return (
    <Library
      books={books}
      pendingIds={pendingIds}
      onUpdateBook={update}
      onMoveBook={move}
      notice={demo ? t("demoNote") : undefined}
      trailing={
        <>
          <Link
            href="/books/new"
            className="flex min-h-11 items-center rounded-card bg-accent px-3 font-sans text-sm font-medium text-accent-foreground focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t("addBook")}
          </Link>
          <LanguageToggle />
          <SignOutButton />
        </>
      }
    />
  );
}
