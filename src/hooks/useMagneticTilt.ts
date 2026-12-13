"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { useReducedMotion } from "./useReducedMotion";

/** How far (degrees) a card tilts at its edge, and how far (px) it is pulled towards the pointer. */
const TILT = 9;
const PULL = 5;
const VARIABLES = ["--tilt-x", "--tilt-y", "--pull-x", "--pull-y"];

/**
 * The "magnetic" hover: when the mouse is over a card, the card tilts towards
 * it and is pulled a little in its direction; when the mouse leaves, it eases
 * back. It sets CSS variables (`--tilt-x`, `--tilt-y`, `--pull-x`, `--pull-y`)
 * that the `magnetic` style turns into a transform, so nothing re-renders.
 * Touch and pens are ignored, and so is everything when less motion is asked for. A mouse
 * moves more often than the screen draws: the card is measured and moved once per frame, so the
 * hover never costs a frame.
 *
 * @returns The pointer handlers to put on the card.
 */
export function useMagneticTilt(): {
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: (event: PointerEvent<HTMLElement>) => void;
} {
  const reduced = useReducedMotion();
  // The latest pointer position waiting for the next frame, and that frame.
  const pending = useRef<{
    element: HTMLElement;
    clientX: number;
    clientY: number;
  } | null>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const apply = () => {
    frame.current = 0;
    const next = pending.current;
    pending.current = null;
    if (!next) return;
    const { element, clientX, clientY } = next;
    // One measure, then the writes: the page is laid out at most once per frame.
    const box = element.getBoundingClientRect();
    // From -1 (left or top edge) to 1 (right or bottom edge).
    const x = ((clientX - box.left) / box.width) * 2 - 1;
    const y = ((clientY - box.top) / box.height) * 2 - 1;
    element.style.setProperty("--tilt-x", `${(-y * TILT).toFixed(2)}deg`);
    element.style.setProperty("--tilt-y", `${(x * TILT).toFixed(2)}deg`);
    element.style.setProperty("--pull-x", `${(x * PULL).toFixed(2)}px`);
    element.style.setProperty("--pull-y", `${(y * PULL).toFixed(2)}px`);
  };

  return {
    onPointerMove: (event) => {
      if (reduced || event.pointerType !== "mouse") return;
      pending.current = {
        element: event.currentTarget,
        clientX: event.clientX,
        clientY: event.clientY,
      };
      if (frame.current === 0) frame.current = requestAnimationFrame(apply);
    },
    onPointerLeave: (event) => {
      pending.current = null;
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      for (const name of VARIABLES)
        event.currentTarget.style.removeProperty(name);
    },
  };
}
