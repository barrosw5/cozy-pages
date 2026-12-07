"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { BookCover } from "./BookCover";
import { BookDetail } from "./BookDetail";

/**
 * The open book in the grid: its cover on the left and its card on the right,
 * in a modal dialog (so Escape closes it, focus stays inside and goes back to
 * the card afterwards). The 3D views do the same with the book itself.
 *
 * Every way of closing it (Escape, the backdrop, the Close button) goes through
 * the dialog's own `close()`, so the browser hands the focus back; `onClose`
 * is then called from the dialog's `close` event.
 */
export function BookDialog(props: ComponentProps<typeof BookDetail>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { onClose } = props;

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-label={props.book.title}
      onClose={onClose}
      onClick={(event) => {
        // A click on the dark backdrop (the dialog itself) closes it.
        if (event.target === dialog.current) close();
      }}
      className="m-auto w-[min(56rem,calc(100%-2rem))] max-h-[calc(100%-2rem)] overflow-hidden rounded-card bg-transparent p-0 text-foreground backdrop:bg-background/80"
    >
      <div className="flex max-h-[calc(100svh-2rem)] flex-col gap-4 overflow-y-auto md:flex-row md:items-start">
        <div className="mx-auto w-40 shrink-0 md:w-64">
          <BookCover book={props.book} />
        </div>
        <div className="min-w-0 flex-1">
          <BookDetail {...props} onClose={close} />
        </div>
      </div>
    </dialog>
  );
}
