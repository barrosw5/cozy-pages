/**
 * The few things a sheet does straight to its `<dialog>` element while it is pulled or closed.
 * They live here, outside React, because they change the page's elements, not its state.
 */

/** Starts a pull: the sheet follows the pointer with no easing. */
export function startPull(dialog: HTMLElement): void {
  dialog.style.transition = "none";
}

/** Moves the sheet down by a distance in px. */
export function pullTo(dialog: HTMLElement, distance: number): void {
  dialog.style.transform = `translateY(${distance}px)`;
}

/** Lets the sheet go back to its place, easing (it was not pulled far enough to close). */
export function settle(dialog: HTMLElement): void {
  dialog.style.transition = "transform var(--duration-quick) var(--ease-open)";
  dialog.style.transform = "";
}

/** Drops any pull at once. */
export function resetPull(dialog: HTMLElement): void {
  dialog.style.transition = "";
  dialog.style.transform = "";
}

/**
 * Starts the closing animation (the sheet slides down).
 *
 * @param dialog - The sheet.
 * @param onEnd - Called when the animation of the sheet itself ends.
 */
export function slideDown(dialog: HTMLElement, onEnd: () => void): void {
  dialog.dataset.closing = "true";
  dialog.addEventListener("animationend", (event) => {
    if (event.target === dialog) onEnd();
  });
}
