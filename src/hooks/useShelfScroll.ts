"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/** How far a finger or a pointer moves (px) before it counts as scrolling, not as a tap. */
const SCROLL_SLOP = 8;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * The vertical scroll of the shelves: a number from 0 (the top shelves) to 1 (the
 * bottom ones). The mouse wheel and a finger dragging on the shelves move it, and
 * so does whatever is given `setScroll` (the scrollbar and its keyboard).
 *
 * @param element - The element the wheel and the finger act on.
 * @param options.enabled - Whether scrolling is allowed now (not while a book is open).
 * @param options.range - How far the view can move, in scene units (0 when all the shelves fit).
 * @param options.pixelsPerUnit - How many screen pixels a scene unit takes at the wall.
 * @returns `scroll`, `setScroll` and `wasScrolled`, which says whether the click that follows a
 *   finger drag should be ignored.
 */
export function useShelfScroll(
  element: RefObject<HTMLElement | null>,
  {
    enabled,
    range,
    pixelsPerUnit,
  }: { enabled: boolean; range: number; pixelsPerUnit: number },
): {
  scroll: number;
  setScroll: (scroll: number) => void;
  wasScrolled: () => boolean;
} {
  const [scroll, setScroll] = useState(0);
  const latest = useRef({ enabled, range, pixelsPerUnit });
  const blocked = useRef(false);

  useEffect(() => {
    latest.current = { enabled, range, pixelsPerUnit };
  });

  useEffect(() => {
    const target = element.current;
    if (!target) return;
    /** Moves the view by some pixels, down when positive. */
    const move = (pixels: number) => {
      const { range: units, pixelsPerUnit: scale } = latest.current;
      if (units <= 0 || scale <= 0) return;
      setScroll((now) => clamp(now + pixels / scale / units));
    };
    const onWheel = (event: WheelEvent) => {
      const { enabled: on, range: units } = latest.current;
      if (!on || units <= 0) return;
      event.preventDefault();
      // A wheel that counts in lines (Firefox) is turned into pixels.
      move(event.deltaMode === 1 ? event.deltaY * 32 : event.deltaY);
    };
    let last: number | null = null;
    let travelled = 0;
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      last = event.clientY;
      travelled = 0;
    };
    const onMove = (event: PointerEvent) => {
      if (last === null || !latest.current.enabled) return;
      const dy = event.clientY - last;
      last = event.clientY;
      travelled += Math.abs(dy);
      if (travelled > SCROLL_SLOP) {
        blocked.current = true;
        // The shelves follow the finger: dragging up shows the shelves below.
        move(-dy);
      }
    };
    const onUp = () => {
      last = null;
      if (blocked.current) setTimeout(() => (blocked.current = false), 80);
    };
    target.addEventListener("wheel", onWheel, { passive: false });
    target.addEventListener("pointerdown", onDown);
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", onUp);
    target.addEventListener("pointercancel", onUp);
    return () => {
      target.removeEventListener("wheel", onWheel);
      target.removeEventListener("pointerdown", onDown);
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", onUp);
      target.removeEventListener("pointercancel", onUp);
    };
  }, [element]);

  return {
    scroll,
    setScroll: (next) => setScroll(clamp(next)),
    wasScrolled: () => blocked.current,
  };
}
