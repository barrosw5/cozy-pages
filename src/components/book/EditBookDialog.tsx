"use client";

import { useTranslations } from "next-intl";
import { Modal, useSheetClose } from "@/components/ui/Modal";
import { bookToFormValues } from "@/lib/bookForm";
import type { Book, BookPatch } from "@/lib/books";
import { BookForm } from "./BookForm";
import { DeleteBook } from "./DeleteBook";
import { ReadingHistory } from "./ReadingHistory";
import type { SeriesTools } from "./SeriesPicker";

/**
 * "Edit <book>": a sheet over the library with the same form as adding a book, filled with the
 * book. "Save changes" and "Cancel" are pinned at the bottom, and "Delete book" at the right end
 * (it asks first). After saving, cancelling or deleting, the sheet slides down.
 */
export function EditBookDialog({
  book,
  seriesTools,
  onSave,
  onDelete,
  onReread,
  onClose,
}: {
  book: Book;
  seriesTools: SeriesTools;
  onSave: (patch: BookPatch) => void;
  onDelete: () => void;
  /** Called when she starts reading the book again. */
  onReread: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("Book");
  return (
    <Modal
      title={t("editTitle", { title: book.title })}
      onClose={onClose}
      wide
      bare
    >
      <EditBookForm
        book={book}
        seriesTools={seriesTools}
        onSave={onSave}
        onDelete={onDelete}
        onReread={onReread}
      />
    </Modal>
  );
}

/** The content of the sheet: it closes the sheet (with the slide down) once it is done. */
function EditBookForm({
  book,
  seriesTools,
  onSave,
  onDelete,
  onReread,
}: Omit<Parameters<typeof EditBookDialog>[0], "onClose">) {
  const t = useTranslations("Book");
  const close = useSheetClose();
  return (
    <BookForm
      // A new form when another book is opened.
      key={book.id}
      initial={bookToFormValues(book)}
      submitLabel={t("save")}
      onSave={(patch) => {
        onSave(patch);
        close();
      }}
      onCancel={close}
      seriesTools={seriesTools}
      bookId={book.id}
      after={<ReadingHistory book={book} onReread={onReread} />}
      trailing={
        <DeleteBook
          title={book.title}
          onDelete={() => {
            onDelete();
            close();
          }}
        />
      }
    />
  );
}
