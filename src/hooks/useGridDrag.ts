"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";

/** How far a mouse must move before a press becomes a drag (px), and how long a finger must rest. */
const MOUSE_SLOP = 6;
const TOUCH_SLOP = 10;
const TOUCH_HOLD_MS = 350;

/** The card being dragged, the card it is over, and how far it has moved. */
export type GridDrag = {
  id: string;
  overId: string | null;
  dx: number;
  dy: number;
};

/**
 * Dragging cards in the grid to put them in another place. A mouse drags after
 * moving a few pixels; a finger drags after resting on the card for a moment, so
 * scrolling the page still works. The card under the pointer is the target.
 * Escape cancels. Cards must carry `data-book-id`.
 *
 * @param options.enabled - Whether dragging is allowed now.
 * @param options.ids - The ids in the order shown.
 * @param options.onDrop - Called with the dragged id and the index it was dropped on.
 * @returns The drag in progress (or `null`), `start` to call on a card's `pointerdown`,
 *   and `wasDragged`, which says whether the click that follows a drop should be ignored.
 */
export function useGridDrag({
  enabled,
  ids,
  onDrop,
}: {
  enabled: boolean;
  ids: readonly string[];
  onDrop: (id: string, index: number) => void;
}): {
  drag: GridDrag | null;
  start: (id: string, event: PointerEvent) => void;
  wasDragged: () => boolean;
} {
  const [drag, setDrag] = useState<GridDrag | null>(null);
  const latest = useRef({ enabled, ids, onDrop });
  const stopCurrent = useRef<(() => void) | null>(null);
  const clickBlocked = useRef(false);

  useEffect(() => {
    latest.current = { enabled, ids, onDrop };
  });
  useEffect(() => () => stopCurrent.current?.(), []);

  const start = useCallback((id: string, event: PointerEvent) => {
    if (!latest.current.enabled) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    stopCurrent.current?.();

    const origin = { x: event.clientX, y: event.clientY };
    const touch = event.pointerType !== "mouse";
    let active = false;
    let overId: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const update = (x: number, y: number) => {
      // The dragged card ignores the pointer (see the page), so what is under it is the target.
      const over = document
        .elementsFromPoint(x, y)
        .map((element) => element.closest<HTMLElement>("[data-book-id]"))
        .find((card) => card && card.dataset.bookId !== id);
      overId = over?.dataset.bookId ?? null;
      setDrag({ id, overId, dx: x - origin.x, dy: y - origin.y });
    };
    const finish = (drop: boolean) => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchmove", onTouchMove);
      stopCurrent.current = null;
      if (active) {
        // The click that ends a drag must not open the card.
        clickBlocked.current = true;
        setTimeout(() => (clickBlocked.current = false), 80);
        const index = overId ? latest.current.ids.indexOf(overId) : -1;
        if (drop && index >= 0) latest.current.onDrop(id, index);
      }
      setDrag(null);
    };
    const onMove = (move: globalThis.PointerEvent) => {
      if (!active) {
        const moved = Math.hypot(
          move.clientX - origin.x,
          move.clientY - origin.y,
        );
        if (touch) {
          // Moving before the hold ends means she is scrolling.
          if (moved > TOUCH_SLOP) finish(false);
        } else if (moved > MOUSE_SLOP) {
          active = true;
          update(move.clientX, move.clientY);
        }
        return;
      }
      update(move.clientX, move.clientY);
    };
    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    const onKey = (key: KeyboardEvent) => {
      if (key.key === "Escape") finish(false);
    };
    // Once a finger is dragging a card, the page must not scroll under it.
    const onTouchMove = (move: TouchEvent) => {
      if (active) move.preventDefault();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    stopCurrent.current = () => finish(false);
    if (touch) {
      timer = setTimeout(() => {
        active = true;
        update(origin.x, origin.y);
      }, TOUCH_HOLD_MS);
    }
  }, []);

  return { drag, start, wasDragged: () => clickBlocked.current };
}
