"use client";

import { useTranslations } from "next-intl";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { useLibraryBooks } from "@/hooks/useLibraryBooks";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { ShareWishlistButton } from "@/components/share/ShareWishlistButton";
import { AddBookLink } from "./AddBookLink";
import { BackupLink } from "./BackupLink";
import { StatsLink } from "./StatsLink";
import { Library } from "./Library";

/**
 * The page a signed-in person lands on: their library. While it is empty a
 * few demo books are shown, with a note saying so. If the library cannot be
 * read, it says so instead of showing the demo.
 */
export function HomeLibrary() {
  const t = useTranslations("Library");
  const {
    books,
    demo,
    loading,
    failed,
    pendingIds,
    update,
    move,
    series,
    editSeries,
    removeSeries,
  } = useLibraryBooks();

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
      series={series}
      onEditSeries={editSeries}
      onRemoveSeries={removeSeries}
      // `?home` keeps the home page from sending a signed-in person straight back here.
      homeHref="/?home"
      // She comes back to the same view and filters after a reload or a change of language.
      persistKey="cozypages-library"
      notice={demo ? t("demoNote") : undefined}
      // Sharing the wishlist makes no sense for the demo books.
      shareAction={demo ? undefined : <ShareWishlistButton />}
      toolbarAction={<AddBookLink />}
      actions={
        <>
          <StatsLink />
          <BackupLink />
          <LanguageToggle />
          <SignOutButton />
        </>
      }
    />
  );
}
