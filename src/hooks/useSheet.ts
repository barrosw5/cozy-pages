"use client";

import {
  pullTo,
  resetPull,
  settle,
  slideDown,
  startPull,
} from "@/lib/sheetDom";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type SyntheticEvent,
} from "react";
import { useBackClose } from "./useBackClose";

/** How far (px) a sheet must be pulled down to be let go. */
const DISMISS_DISTANCE = 120;
/** How long (ms) to wait for the closing animation before closing anyway. */
const CLOSE_FALLBACK_MS = 500;

/**
 * The behaviour of a sheet: a dialog that rises from the bottom of the screen and goes back
 * down when it closes. Escape, a click on the dimmed page, the Close button, a swipe down
 * on its top edge (the grabber) and the back button all close it the same way: the sheet slides down first and the
 * page is told afterwards, once, whatever way it was closed. With reduced motion it closes at once.
 *
 * @param onClose - Called once, when the sheet has closed.
 * @returns `setDialog` (the callback ref of the `<dialog>`), `close` (animated), the dialog's `onCancel` and `onClose`
 *   handlers, and the pointer handlers of the part of the sheet that can be pulled down.
 */
export function useSheet(onClose: () => void): {
  setDialog: (element: HTMLDialogElement | null) => void;
  close: () => void;
  onCancel: (event: SyntheticEvent) => void;
  onNativeClose: () => void;
  pull: {
    onPointerDown: (event: ReactPointerEvent) => void;
    onPointerMove: (event: ReactPointerEvent) => void;
    onPointerUp: (event: ReactPointerEvent) => void;
    onPointerCancel: (event: ReactPointerEvent) => void;
  };
} {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
  const told = useRef(false);
  const closing = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = useRef<number | null>(null);
  const pulled = useRef(0);

  const tell = useCallback(() => {
    if (told.current) return;
    told.current = true;
    onClose();
  }, [onClose]);

  const finish = useCallback(() => {
    clearTimeout(timer.current);
    dialog?.close();
    tell();
  }, [dialog, tell]);

  const close = useCallback(() => {
    const element = dialog;
    if (!element || closing.current) return;
    closing.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    slideDown(element, finish);
    timer.current = setTimeout(finish, CLOSE_FALLBACK_MS);
  }, [dialog, finish]);

  useEffect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  }, [dialog]);
  // The back button (or gesture) closes the sheet like any other way, instead of leaving the app.
  useBackClose(true, close);
  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    setDialog,
    close,
    // Escape: the sheet goes down like any other way of closing.
    onCancel: (event) => {
      event.preventDefault();
      close();
    },
    onNativeClose: tell,
    pull: {
      onPointerDown: (event) => {
        // A swipe down on the top edge (a mouse drags it too).
        start.current = event.clientY;
        pulled.current = 0;
        event.currentTarget.setPointerCapture(event.pointerId);
        if (dialog) startPull(dialog);
      },
      onPointerMove: (event) => {
        if (start.current === null || !dialog) return;
        pulled.current = Math.max(0, event.clientY - start.current);
        pullTo(dialog, pulled.current);
      },
      onPointerUp: () => {
        const element = dialog;
        if (start.current === null || !element) return;
        start.current = null;
        if (pulled.current > DISMISS_DISTANCE) {
          close();
        } else {
          // Not far enough: it settles back.
          settle(element);
        }
      },
      onPointerCancel: () => {
        start.current = null;
        if (dialog) resetPull(dialog);
      },
    },
  };
}
