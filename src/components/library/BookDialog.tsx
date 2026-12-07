"use client";

import type { ComponentProps } from "react";
import { useSheet } from "@/hooks/useSheet";
import { BookCover } from "./BookCover";
import { BookDetail } from "./BookDetail";

/**
 * A book opened from the list: its cover on the left and its card on the right, in a sheet that
 * rises from the bottom (so Escape closes it, focus stays inside and goes back to the row afterwards).
 * Every way of closing it (Escape, the dimmed page, the Close button, a swipe down on the top edge)
 * slides it back down and then tells the page once. The shelf does the same with the book itself.
 */
export function BookDialog(props: ComponentProps<typeof BookDetail>) {
  const sheet = useSheet(() => props.onClose?.());

  return (
    <dialog
      ref={(element) => sheet.setDialog(element)}
      aria-label={props.book.title}
      onCancel={sheet.onCancel}
      onClose={sheet.onNativeClose}
      onClick={(event) => {
        // A click on the dimmed page (the dialog itself) closes it.
        if (event.target === event.currentTarget) sheet.close();
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto w-full max-w-dialog animate-sheet overflow-hidden rounded-t-sheet border border-b-0 border-border bg-background p-0 text-foreground shadow-xl backdrop:bg-background/80 open:flex open:max-h-[calc(100svh-2rem)] open:flex-col"
    >
      <div
        {...sheet.pull}
        className="flex shrink-0 cursor-grab touch-none justify-center pb-1 pt-2"
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-10 rounded-full bg-border"
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 md:flex-row md:items-start md:p-6">
        <div className="mx-auto w-40 shrink-0 md:w-64">
          <BookCover book={props.book} />
        </div>
        <div className="min-w-0 flex-1">
          <BookDetail {...props} onClose={sheet.close} />
        </div>
      </div>
    </dialog>
  );
}
