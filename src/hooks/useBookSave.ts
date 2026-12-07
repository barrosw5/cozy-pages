"use client";

import type { Book, BookPatch } from "@/lib/books";
import { spineColorForCover } from "@/lib/spineColorFor";
import { savedKind, showToast } from "@/lib/toast";

/**
 * Saves the changes she made to a book in its form. A new cover gives the spine a new colour
 * (taken once, from the picture), no cover gives it back its own, and a brief confirmation
 * says so (and that the change is only on the device for now, when there is no connection).
 *
 * @param update - Changes a book (`useLibraryBooks().update`).
 * @returns A function that takes the book and the changes from its form.
 */
export function useBookSave(
  update: (id: string, patch: BookPatch) => void,
): (book: Book, patch: BookPatch) => void {
  return (book, patch) => {
    const coverChanged =
      patch.coverUrl !== book.coverUrl || patch.coverImage !== book.coverImage;
    const hasCover = Boolean(patch.coverUrl || patch.coverImage);
    update(
      book.id,
      coverChanged && !hasCover ? { ...patch, spineColor: undefined } : patch,
    );
    if (coverChanged && hasCover) {
      void spineColorForCover(patch).then((spineColor) => {
        if (spineColor) update(book.id, { spineColor });
      });
    }
    showToast(savedKind("saved", navigator.onLine));
  };
}
