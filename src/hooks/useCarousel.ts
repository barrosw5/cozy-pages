"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/** After a step, wheel notches are ignored for this long (ms). */
const STEP_LOCK_MS = 420;
/** A wheel movement smaller than this is the soft tail of a trackpad swipe. */
const NOTCH = 40;

/**
 * Which book is in the middle of the carousel, and how to move it.
 *
 * @param count - How many books the carousel has.
 * @returns The index of the book in the middle (always inside the range),
 *   a function to set it, and `step` to move by one (negative goes back).
 */
export function useCarouselIndex(count: number): {
  index: number;
  setIndex: (index: number) => void;
  step: (direction: number) => void;
} {
  const [raw, setRaw] = useState(0);
  const last = Math.max(0, count - 1);
  // Always inside the range, even when a search leaves fewer books.
  const index = Math.min(raw, last);
  return {
    index,
    setIndex: (next) => setRaw(Math.max(0, Math.min(last, next))),
    step: (direction) =>
      setRaw((current) =>
        Math.max(0, Math.min(last, Math.min(current, last) + direction)),
      ),
  };
}

/**
 * Lets the mouse wheel (or a trackpad swipe) move the carousel one book at a
 * time, instead of scrolling the page. At the first and the last book the
 * wheel goes through to the page, so the page can still be scrolled.
 *
 * @param ref - The element that listens (it must be mounted).
 * @param enabled - Whether the carousel is showing.
 * @param index - The book in the middle now.
 * @param count - How many books there are.
 * @param step - Moves the carousel by one in a direction (-1 or 1).
 */
export function useWheelStep(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  index: number,
  count: number,
  step: (direction: number) => void,
): void {
  const lockedUntil = useRef(0);
  const latest = useRef({ index, count, step });
  useEffect(() => {
    latest.current = { index, count, step };
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    const onWheel = (event: WheelEvent) => {
      // Lines and pages are turned into pixels, so every device counts the same.
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
      const x = event.deltaX * unit;
      const y = event.deltaY * unit;
      const delta = Math.abs(x) > Math.abs(y) ? x : y;
      if (Math.abs(delta) < 2) return;
      const direction = Math.sign(delta);
      const { index: current, count: total, step: move } = latest.current;
      const atEdge =
        (direction < 0 && current <= 0) ||
        (direction > 0 && current >= total - 1);
      // At the first or last book the page scrolls as usual.
      if (atEdge) return;
      event.preventDefault();
      const now = performance.now();
      if (now < lockedUntil.current) {
        // The soft tail of a trackpad swipe keeps the lock, so one swipe is one step.
        if (Math.abs(delta) < NOTCH) lockedUntil.current = now + 160;
        return;
      }
      lockedUntil.current = now + STEP_LOCK_MS;
      move(direction);
    };
    // Not passive, so it can stop the page from scrolling.
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [ref, enabled]);
}

/** A swipe must go at least this far sideways (px) to move the carousel. */
const SWIPE_MIN = 40;

/**
 * Lets a finger swipe sideways move the carousel one book at a time (the
 * touch screen's version of the mouse wheel). A swipe is mostly horizontal;
 * a vertical drag is left to the page, which scrolls as usual. The element
 * should allow vertical panning only (`touch-action: pan-y`), so the browser
 * keeps the vertical scroll and hands the horizontal movement over to us.
 *
 * @param ref - The element that listens (it must be mounted).
 * @param enabled - Whether the carousel is showing and no book is open.
 * @param step - Moves the carousel by one in a direction (-1 or 1).
 */
export function useSwipeStep(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  step: (direction: number) => void,
): void {
  const latest = useRef(step);
  useEffect(() => {
    latest.current = step;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    let start: { x: number; y: number; id: number } | null = null;
    const onDown = (event: PointerEvent) => {
      // Only a finger or a pen: the mouse has the wheel and the arrow keys.
      if (event.pointerType === "mouse") return;
      start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    };
    const onUp = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = null;
      // Mostly sideways and far enough: a swipe to the left shows the next book.
      if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.5) {
        latest.current(dx < 0 ? 1 : -1);
      }
    };
    const onCancel = () => {
      start = null;
    };
    element.addEventListener("pointerdown", onDown);
    element.addEventListener("pointerup", onUp);
    element.addEventListener("pointercancel", onCancel);
    return () => {
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("pointerup", onUp);
      element.removeEventListener("pointercancel", onCancel);
    };
  }, [ref, enabled]);
}
