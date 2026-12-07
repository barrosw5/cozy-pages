"use client";

import { useTranslations } from "next-intl";
import { AddBookDialog } from "@/components/book/AddBookDialog";
import { EditBookDialog } from "@/components/book/EditBookDialog";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { ShareWishlistButton } from "@/components/share/ShareWishlistButton";
import { menuItem } from "@/components/ui/menuStyles";
import { useAuth } from "@/hooks/useAuth";
import { useBookSave } from "@/hooks/useBookSave";
import { useLibraryBooks } from "@/hooks/useLibraryBooks";
import { Link } from "@/i18n/navigation";
import { rereadPatch, todayIso } from "@/lib/reading";
import { AccountMenu } from "./AccountMenu";
import { BackupLink } from "./BackupLink";
import { Library } from "./Library";

/**
 * The page a signed-in person lands on: their library. While it is empty a
 * few demo books are shown, with a note saying so. If the library cannot be
 * read, it says so instead of showing the demo.
 */
export function HomeLibrary() {
  const t = useTranslations("Library");
  const { state } = useAuth();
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
    add,
    saveSeries,
    remove,
  } = useLibraryBooks();
  const saveBook = useBookSave(update);
  const name =
    state.status === "signedIn"
      ? (state.user.displayName ?? state.user.email)
      : null;

  if (loading) {
    return (
      <main className="flex flex-1 flex-col">
        <p
          role="status"
          className="p-6 text-center font-serif italic text-muted"
        >
          {t("loading")}
        </p>
      </main>
    );
  }

  if (failed) {
    return (
      <main className="flex flex-1 flex-col">
        <p
          role="alert"
          className="p-6 text-center font-serif italic text-danger"
        >
          {t("loadFailed")}
        </p>
      </main>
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
      // She comes back to the same sheet and filters after a reload or a change of language.
      persistKey="cozypages-library"
      notice={demo ? t("demoNote") : undefined}
      // Sharing the wishlist makes no sense for the demo books.
      shareAction={demo ? undefined : <ShareWishlistButton />}
      renderAddBook={(close) => (
        <AddBookDialog
          books={books}
          demo={demo}
          add={add}
          update={update}
          series={series}
          saveSeries={saveSeries}
          onClose={close}
        />
      )}
      renderEditBook={(book, close) => (
        <EditBookDialog
          book={book}
          seriesTools={{
            series,
            books: demo ? [] : books,
            onCreate: saveSeries,
          }}
          onSave={(patch) => saveBook(book, patch)}
          onDelete={() => remove(book.id)}
          onReread={() => update(book.id, rereadPatch(book, todayIso()))}
          onClose={close}
        />
      )}
      account={
        <AccountMenu name={name}>
          <div
            data-keep-open
            className="flex items-center justify-between gap-3 px-3 py-1"
          >
            <span className="font-sans text-sm text-muted">
              {t("account.language")}
            </span>
            <LanguageToggle />
          </div>
          <BackupLink />
          {/* `?home` keeps the home page from sending a signed-in person straight back here. */}
          <Link href="/?home" className={menuItem}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5 fill-none stroke-current"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 11.5 12 5l8 6.5M6 10v9h12v-9" />
            </svg>
            {t("account.home")}
          </Link>
          <SignOutButton />
        </AccountMenu>
      }
    />
  );
}
