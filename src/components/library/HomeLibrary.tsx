"use client";

import { useTranslations } from "next-intl";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { useLibraryBooks } from "@/hooks/useLibraryBooks";
import { Library } from "./Library";

/**
 * The page a signed-in person lands on: their library. While it is empty a
 * few demo books are shown, with a note saying so.
 */
export function HomeLibrary() {
  const t = useTranslations("Library");
  const { books, demo, loading, update } = useLibraryBooks();

  if (loading) {
    return (
      <p role="status" className="p-6 text-center font-serif italic text-muted">
        {t("loading")}
      </p>
    );
  }

  return (
    <Library
      books={books}
      onUpdateBook={update}
      notice={demo ? t("demoNote") : undefined}
      trailing={<SignOutButton />}
    />
  );
}
