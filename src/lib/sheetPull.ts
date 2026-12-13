/**
 * When a sheet pulled down by a finger closes: when it went far enough, or when it was flicked
 * down quickly (people close a sheet with a short, fast swipe as often as with a long one).
 */

/** How far (px) a sheet must be pulled down to close. */
export const DISMISS_DISTANCE = 120;
/** How far (px) a quick flick must go, at least, to close. */
const FLICK_DISTANCE = 40;
/** How fast (px per ms) a flick down must be to close. */
const FLICK_SPEED = 0.5;
/** How far (px) the finger moves before the move counts as a pull or a scroll. */
export const PULL_SLOP = 8;

/**
 * Decides whether a sheet let go after a pull closes.
 *
 * @param distance - How far it was pulled down (px).
 * @param speed - How fast the finger was moving down when it let go (px per ms; negative is up).
 * @returns `true` to close it, `false` to let it settle back.
 */
export function shouldDismiss(distance: number, speed: number): boolean {
  return (
    distance > DISMISS_DISTANCE ||
    (distance > FLICK_DISTANCE && speed > FLICK_SPEED)
  );
}

/**
 * What a finger move means at its start, once it has gone past `PULL_SLOP`.
 *
 * @param dx - How far it moved across (px).
 * @param dy - How far it moved down (px; negative is up).
 * @param canPull - Whether everything under the finger is at its top.
 * @returns `pull` (the sheet follows the finger), `scroll` (the page does as usual), or `wait`
 *   (not far enough yet to tell).
 */
export function pullIntent(
  dx: number,
  dy: number,
  canPull: boolean,
): "pull" | "scroll" | "wait" {
  if (Math.hypot(dx, dy) < PULL_SLOP) return "wait";
  return canPull && dy > 0 && dy > Math.abs(dx) ? "pull" : "scroll";
}
