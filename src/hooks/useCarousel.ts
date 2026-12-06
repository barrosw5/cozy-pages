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
