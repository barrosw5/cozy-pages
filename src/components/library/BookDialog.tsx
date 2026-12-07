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
 * the dialog's own `close()`, so the browser hands the focus back, and then tell
 * the page with `onClose` (once; Escape reaches it through the dialog's `close` event).
 */
export function BookDialog(props: ComponentProps<typeof BookDetail>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const told = useRef(false);
  const { onClose } = props;
  // The page is told once, whether the dialog closed by a button (we tell it at once) or by
  // Escape (the browser's `close` event does): it never depends on the event's timing.
  const tell = () => {
    if (told.current) return;
    told.current = true;
    onClose?.();
  };

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  const close = () => {
    dialog.current?.close();
    tell();
  };

  return (
    <dialog
      ref={dialog}
      aria-label={props.book.title}
      onClose={tell}
      onClick={(event) => {
        // A click on the dark backdrop (the dialog itself) closes it.
        if (event.target === dialog.current) close();
      }}
      className="m-auto w-full max-h-svh max-w-dialog animate-dialog overflow-y-auto rounded-card bg-transparent p-4 text-foreground backdrop:bg-background/80"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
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
