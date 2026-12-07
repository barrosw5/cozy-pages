"use client";

import { useBookId } from "@/hooks/useBookId";
import { useLibraryBooks } from "@/hooks/useLibraryBooks";
import { useRouter } from "@/i18n/navigation";
import { rereadPatch, todayIso } from "@/lib/reading";
import { spineColorForCover } from "@/lib/spineColorFor";
import { savedKind, showToast } from "@/lib/toast";
import { BookEditor } from "./BookEditor";

/**
 * The page of one book. It reads the id from the address, finds the book in
 * the library and gives it to the editor; saving, deleting and going back are
 * done here.
 */
export function BookPage() {
  const bookId = useBookId();
  const router = useRouter();
  const { books, loading, failed, update, remove, series, saveSeries } =
    useLibraryBooks();
  const book = books.find((candidate) => candidate.id === bookId) ?? null;

  return (
    <BookEditor
      state={loading ? "loading" : failed ? "failed" : "ready"}
      book={book}
      onSave={(patch) => {
        if (!book) return;
        const coverChanged =
          patch.coverUrl !== book.coverUrl ||
          patch.coverImage !== book.coverImage;
        const hasCover = Boolean(patch.coverUrl || patch.coverImage);
        // A new cover gives the spine a new colour; no cover gives it back its own.
        update(
          book.id,
          coverChanged && !hasCover
            ? { ...patch, spineColor: undefined }
            : patch,
        );
        if (coverChanged && hasCover) {
          const bookId = book.id;
          void spineColorForCover(patch).then((spineColor) => {
            if (spineColor) update(bookId, { spineColor });
          });
        }
        // A brief confirmation (it says so if the change is only on the device for now).
        showToast(savedKind("saved", navigator.onLine));
      }}
      onDelete={() => {
        if (!book) return;
        remove(book.id);
        router.push("/library");
      }}
      onReread={() => {
        if (!book) return;
        update(book.id, rereadPatch(book, todayIso()));
      }}
      onCancel={() => router.push("/library")}
      seriesTools={{ series, books, onCreate: saveSeries }}
    />
  );
}
