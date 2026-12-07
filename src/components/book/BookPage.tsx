"use client";

import { useBookId } from "@/hooks/useBookId";
import { useBookSave } from "@/hooks/useBookSave";
import { useLibraryBooks } from "@/hooks/useLibraryBooks";
import { useRouter } from "@/i18n/navigation";
import { rereadPatch, todayIso } from "@/lib/reading";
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
  const save = useBookSave(update);

  return (
    <BookEditor
      state={loading ? "loading" : failed ? "failed" : "ready"}
      book={book}
      onSave={(patch) => {
        if (book) save(book, patch);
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
