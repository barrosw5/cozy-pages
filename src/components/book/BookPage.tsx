"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useLibraryBooks } from "@/hooks/useLibraryBooks";
import { useRouter } from "@/i18n/navigation";
import { spineColorFor } from "@/lib/spineColorFor";
import { BookEditor } from "./BookEditor";

/**
 * The page of one book. It reads the id from the address, finds the book in
 * the library and gives it to the editor; saving, deleting and going back are
 * done here.
 */
export function BookPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { books, loading, failed, update, remove } = useLibraryBooks();
  const [saved, setSaved] = useState(false);
  const book = books.find((candidate) => candidate.id === params.id) ?? null;

  return (
    <BookEditor
      state={loading ? "loading" : failed ? "failed" : "ready"}
      book={book}
      saved={saved}
      onSave={(patch) => {
        if (!book) return;
        const coverChanged = patch.coverUrl !== book.coverUrl;
        // A new cover gives the spine a new colour; no cover gives it back its own.
        update(
          book.id,
          coverChanged && !patch.coverUrl
            ? { ...patch, spineColor: undefined }
            : patch,
        );
        if (coverChanged && patch.coverUrl) {
          const bookId = book.id;
          void spineColorFor(patch.coverUrl).then((spineColor) => {
            if (spineColor) update(bookId, { spineColor });
          });
        }
        setSaved(true);
      }}
      onDelete={() => {
        if (!book) return;
        remove(book.id);
        router.push("/library");
      }}
      onCancel={() => router.push("/library")}
    />
  );
}
