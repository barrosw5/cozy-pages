"use client";

import type { PointerEvent } from "react";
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
 * Touch and pens are ignored, and so is everything when less motion is asked for.
 *
 * @returns The pointer handlers to put on the card.
 */
export function useMagneticTilt(): {
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: (event: PointerEvent<HTMLElement>) => void;
} {
  const reduced = useReducedMotion();
  return {
    onPointerMove: (event) => {
      if (reduced || event.pointerType !== "mouse") return;
      const element = event.currentTarget;
      const box = element.getBoundingClientRect();
      // From -1 (left or top edge) to 1 (right or bottom edge).
      const x = ((event.clientX - box.left) / box.width) * 2 - 1;
      const y = ((event.clientY - box.top) / box.height) * 2 - 1;
      element.style.setProperty("--tilt-x", `${(-y * TILT).toFixed(2)}deg`);
      element.style.setProperty("--tilt-y", `${(x * TILT).toFixed(2)}deg`);
      element.style.setProperty("--pull-x", `${(x * PULL).toFixed(2)}px`);
      element.style.setProperty("--pull-y", `${(y * PULL).toFixed(2)}px`);
    },
    onPointerLeave: (event) => {
      for (const name of VARIABLES)
        event.currentTarget.style.removeProperty(name);
    },
  };
}
