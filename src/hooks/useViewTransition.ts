"use client";

import { flushSync } from "react-dom";
import { useReducedMotion } from "./useReducedMotion";

/**
 * Lets a change to what is on screen animate: the things that stay glide to
 * their new place and the others fade. It uses the browser's View Transitions;
 * where they do not exist, or the person prefers less motion, the change just
 * happens.
 *
 * @param enabled - Whether to animate (for example, only while a view that has named elements is showing).
 * @returns `run(change)`, which applies the change (a state update) with the animation.
 */
export function useViewTransition(enabled: boolean): {
  run: (change: () => void) => void;
} {
  const reduced = useReducedMotion();
  return {
    run: (change) => {
      const start = (
        document as Document & {
          startViewTransition?: (update: () => void) => {
            ready: Promise<void>;
            finished: Promise<void>;
            updateCallbackDone: Promise<void>;
          };
        }
      ).startViewTransition;
      // Automated browsers (tests) crash on view transitions inside nested frames, so they skip them.
      if (!enabled || reduced || !start || navigator.webdriver) {
        change();
        return;
      }
      const transition = start.call(document, () => flushSync(change));
      // Typing quickly starts a new transition before the last one ends, which
      // makes the browser reject the old one. That is expected, not an error.
      const ignore = () => {};
      transition.ready.catch(ignore);
      transition.finished.catch(ignore);
      transition.updateCallbackDone.catch(ignore);
    },
  };
}
