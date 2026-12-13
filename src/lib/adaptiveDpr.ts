/**
 * Keeps the 3D shelf smooth on a slow device: while it moves (a book coming forward, the camera
 * gliding), the time between frames is watched, and when the frames come too slowly the picture is
 * drawn with fewer pixels, one step at a time, never below one pixel per CSS pixel.
 */

/** A frame that takes longer than this (s) is too slow for 60 fps, with a little slack (50 fps). */
export const SLOW_FRAME_S = 1 / 50;
/** How many frames in a row are looked at before deciding. */
export const DPR_WINDOW = 30;
/** How much the pixel ratio goes down in one step. */
export const DPR_STEP = 0.25;
/** A gap longer than this (s) is not a slow frame: the scene was idle (it only draws when something moves). */
const IDLE_GAP_S = 0.1;

/** What the watcher remembers between frames. */
export type DprWatch = { frames: number; total: number };

/** A watcher that has seen nothing yet. */
export const NEW_DPR_WATCH: DprWatch = { frames: 0, total: 0 };

/**
 * Takes one frame into account and says whether the pixel ratio must go down.
 *
 * @param watch - What was seen so far.
 * @param delta - The time since the previous frame (s).
 * @param dpr - The pixel ratio now.
 * @returns The new watch, and the pixel ratio to use (the same one, or one step lower).
 */
export function watchFrame(
  watch: DprWatch,
  delta: number,
  dpr: number,
): { watch: DprWatch; dpr: number } {
  // An idle gap starts a new run: only frames of one movement are compared.
  if (delta > IDLE_GAP_S) return { watch: NEW_DPR_WATCH, dpr };
  const next = { frames: watch.frames + 1, total: watch.total + delta };
  if (next.frames < DPR_WINDOW) return { watch: next, dpr };
  const slow = next.total / next.frames > SLOW_FRAME_S;
  return {
    watch: NEW_DPR_WATCH,
    dpr: slow ? Math.max(1, Math.round((dpr - DPR_STEP) * 100) / 100) : dpr,
  };
}
