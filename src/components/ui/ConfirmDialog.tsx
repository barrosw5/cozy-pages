"use client";

import { useEffect, useRef } from "react";
import { useBackClose } from "@/hooks/useBackClose";
import { buttonStyles } from "./buttonStyles";

/**
 * A small alert in the middle of the screen that asks before something that cannot be undone. The safe
 * answer ("Keep it") comes first and has the focus; the destructive one is red. Escape, a click
 * on the dimmed page and the back button answer "no". It opens above whatever is open (a sheet too).
 */
export function ConfirmDialog({
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);
  // Going back answers "no", like Escape.
  useBackClose(true, onCancel);

  return (
    <dialog
      ref={dialog}
      role="alertdialog"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm animate-dialog rounded-card border border-border bg-background p-5 text-foreground shadow-xl backdrop:bg-background/80"
    >
      <div className="flex flex-col gap-4">
        <p className="font-serif text-lg">{message}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className={buttonStyles.outline}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`${buttonStyles.danger} bg-danger text-background`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
