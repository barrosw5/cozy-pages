"use client";

import { useTranslations } from "next-intl";
import { createContext, useContext, type ReactNode } from "react";
import { useSheet } from "@/hooks/useSheet";
import { buttonStyles } from "./buttonStyles";

/** What a sheet's content can ask of it: to close (with the slide down). */
const SheetContext = createContext<() => void>(() => {});

/**
 * Closes the sheet that the component is in, with the animation (the content of a sheet uses it
 * after saving or cancelling). Outside a sheet it does nothing.
 */
export function useSheetClose(): () => void {
  return useContext(SheetContext);
}

/**
 * A sheet for a short task: it rises from the bottom of the screen (round corners on top, square
 * ones where it meets the edge) with a grabber, a title and a close button (an X, named "Close"),
 * and goes back down when it closes. Escape, a click on the dimmed page, the close button and a
 * swipe down on the top edge all close it. The focus goes back to what opened it (the browser does
 * that for a `dialog`). It is not shown until it is mounted, so the content only loads when it is wanted.
 *
 * There is a single scrolling area: the content. By default the content has its own padding and
 * scrolls; a form that keeps its buttons pinned at the bottom of the sheet passes `bare`, and then
 * lays out its own scrolling body and footer (it fills the sheet: `flex min-h-0 flex-1 flex-col`).
 */
export function Modal({
  title,
  onClose,
  wide = false,
  bare = false,
  children,
}: {
  title: string;
  onClose: () => void;
  /** A wider sheet, for a form with fields side by side. */
  wide?: boolean;
  /** The content lays out its own scrolling body and pinned footer. */
  bare?: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("Ui");
  const sheet = useSheet(onClose);

  return (
    <dialog
      ref={(element) => sheet.setDialog(element)}
      aria-label={title}
      onCancel={sheet.onCancel}
      onClose={sheet.onNativeClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) sheet.close();
      }}
      className={`fixed inset-x-0 bottom-0 top-auto m-0 mx-auto w-full ${wide ? "max-w-3xl" : "max-w-xl"} animate-sheet overflow-hidden rounded-t-sheet border border-b-0 border-border bg-background p-0 text-foreground shadow-xl backdrop:bg-background/80 open:flex open:max-h-[calc(100svh-2rem)] open:flex-col`}
    >
      <SheetContext value={sheet.close}>
        <div
          {...sheet.pull}
          // The top edge can be pulled down to close; the page under a finger on it must not scroll.
          className="flex shrink-0 cursor-grab touch-none flex-col gap-2 px-5 pb-2 pt-2 md:px-6"
        >
          <span
            aria-hidden="true"
            className="mx-auto h-1.5 w-10 rounded-full bg-border"
          />
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-serif text-2xl font-bold leading-tight text-balance">
              {title}
            </h2>
            <button
              type="button"
              onClick={sheet.close}
              // Pressing it must not start a pull.
              onPointerDown={(event) => event.stopPropagation()}
              aria-label={t("close")}
              className={`${buttonStyles.quiet} -mr-2 -mt-1 shrink-0 px-2`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5 fill-none stroke-current"
                strokeWidth="1.75"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>
        {bare ? (
          children
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5 md:px-6">
            {children}
          </div>
        )}
      </SheetContext>
    </dialog>
  );
}
