"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, type ReactNode } from "react";
import { buttonStyles } from "./buttonStyles";

/**
 * A modal dialog for a short task: a title, a close button (an X, named "Close")
 * and the content. Escape, a click on the dark backdrop and the close button all close it, and the focus
 * goes back to what opened it (the browser does that for a `dialog`). It is not shown until it is
 * mounted, so the content only loads when it is wanted.
 */
export function Modal({
  title,
  onClose,
  wide = false,
  children,
}: {
  title: string;
  onClose: () => void;
  /** A wider dialog, for a form with fields side by side. */
  wide?: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("Ui");
  const dialog = useRef<HTMLDialogElement>(null);
  const told = useRef(false);
  // The page is told once, whether it closed by a button (at once) or by Escape (the browser's `close` event).
  const tell = () => {
    if (told.current) return;
    told.current = true;
    onClose();
  };
  const close = () => {
    dialog.current?.close();
    tell();
  };

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={tell}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
      className={`m-auto w-[calc(100%-2rem)] ${wide ? "max-w-3xl" : "max-w-xl"} animate-dialog rounded-card border border-border bg-background p-0 text-foreground shadow-xl backdrop:bg-background/80`}
    >
      <div className="flex max-h-[calc(100svh-2rem)] flex-col gap-4 overflow-y-auto p-5 md:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold leading-tight text-balance">
            {title}
          </h2>
          <button
            type="button"
            onClick={close}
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
        {children}
      </div>
    </dialog>
  );
}
