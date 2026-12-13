"use client";

import {
  isScrolledFromTop,
  pullTo,
  resetPull,
  settle,
  slideDown,
  startPull,
} from "@/lib/sheetDom";
import { PULL_SLOP, pullIntent, shouldDismiss } from "@/lib/sheetPull";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type SyntheticEvent,
} from "react";
import { useBackClose } from "./useBackClose";

/** How long (ms) to wait for the closing animation before closing anyway. */
const CLOSE_FALLBACK_MS = 500;

/**
 * The behaviour of a sheet: a dialog that rises from the bottom of the screen and goes back
 * down when it closes. Escape, a click on the dimmed page, the Close button, a pull down
 * and the back button all close it the same way: the sheet slides down first and the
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

  // A finger pulls the sheet down from anywhere on it, as a person does to put something away:
  // when everything under the finger is at its top, moving down drags the sheet (and the page's
  // pull-to-refresh never starts); otherwise the finger scrolls, as usual, until it lifts.
  useEffect(() => {
    if (!dialog) return;
    let touch: {
      x: number;
      y: number;
      canPull: boolean;
      mode: "pull" | "scroll" | "wait";
      lastY: number;
      lastAt: number;
      speed: number;
    } | null = null;

    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || closing.current) {
        touch = null;
        return;
      }
      const point = event.touches[0]!;
      touch = {
        x: point.clientX,
        y: point.clientY,
        canPull: !isScrolledFromTop(event.target, dialog),
        mode: "wait",
        lastY: point.clientY,
        lastAt: event.timeStamp,
        speed: 0,
      };
    };
    const onMove = (event: TouchEvent) => {
      if (!touch) return;
      const point = event.touches[0]!;
      const dx = point.clientX - touch.x;
      const dy = point.clientY - touch.y;
      if (touch.mode === "wait") {
        touch.mode = pullIntent(dx, dy, touch.canPull);
        if (touch.mode === "pull") startPull(dialog);
      }
      if (touch.mode !== "pull") return;
      // The sheet follows the finger; the page under it neither scrolls nor refreshes.
      event.preventDefault();
      const elapsed = event.timeStamp - touch.lastAt;
      if (elapsed > 0) touch.speed = (point.clientY - touch.lastY) / elapsed;
      touch.lastY = point.clientY;
      touch.lastAt = event.timeStamp;
      pulled.current = Math.max(0, dy - PULL_SLOP);
      pullTo(dialog, pulled.current);
    };
    const onEnd = () => {
      const was = touch;
      touch = null;
      if (!was || was.mode !== "pull") return;
      if (shouldDismiss(pulled.current, was.speed)) close();
      else settle(dialog);
    };

    dialog.addEventListener("touchstart", onStart, { passive: true });
    // Not passive: a pull must stop the page from scrolling (and from refreshing).
    dialog.addEventListener("touchmove", onMove, { passive: false });
    dialog.addEventListener("touchend", onEnd);
    dialog.addEventListener("touchcancel", onEnd);
    return () => {
      dialog.removeEventListener("touchstart", onStart);
      dialog.removeEventListener("touchmove", onMove);
      dialog.removeEventListener("touchend", onEnd);
      dialog.removeEventListener("touchcancel", onEnd);
    };
  }, [dialog, close]);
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
        // A mouse or a pen drags the top edge; a finger is followed anywhere on the sheet (above).
        if (event.pointerType === "touch") return;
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
        if (shouldDismiss(pulled.current, 0)) {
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
