"use client";

import { useThree, type ThreeEvent } from "@react-three/fiber";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Plane, Raycaster, Vector2, Vector3 } from "three";

const MOUSE_SLOP = 6;
const TOUCH_SLOP = 10;
const TOUCH_HOLD_MS = 350;

/** Where the dragged book is on the wall, in scene units. */
export type ShelfDragPoint = { id: string; x: number; y: number };

/** The plane the books stand on (about the middle of the shelf's depth). */
const WALL = new Plane(new Vector3(0, 0, 1), 0);

/**
 * Dragging a book on the 3D shelf to another place. The book follows the
 * pointer across the wall and the others make room for it where it would land;
 * letting go puts it there. A mouse drags after moving a few pixels; a finger
 * after resting on the book for a moment (so the page still scrolls). Escape cancels.
 * Use inside the canvas.
 *
 * @param options.enabled - Whether dragging is allowed now.
 * @param options.indexAt - Where in the order the book would land if dropped at this point.
 * @param options.onDrop - Called with the book and the index it was dropped on.
 * @returns `point` (read it every frame), `drag` (which book and the index it
 *   would land on, for the preview), `grab` for a book's `pointerdown`, and
 *   `wasDragged` (whether the click after a drop should be ignored).
 */
export function useShelfDrag({
  enabled,
  indexAt,
  onDrop,
}: {
  enabled: boolean;
  indexAt: (id: string, x: number, y: number) => number;
  onDrop: (id: string, index: number) => void;
}): {
  point: RefObject<ShelfDragPoint | null>;
  drag: { id: string; index: number } | null;
  grab: (id: string, event: ThreeEvent<PointerEvent>) => void;
  wasDragged: () => boolean;
} {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const point = useRef<ShelfDragPoint | null>(null);
  const [drag, setDrag] = useState<{ id: string; index: number } | null>(null);
  const latest = useRef({ enabled, indexAt, onDrop });
  const stopCurrent = useRef<(() => void) | null>(null);
  const clickBlocked = useRef(false);

  useEffect(() => {
    latest.current = { enabled, indexAt, onDrop };
  });
  useEffect(() => () => stopCurrent.current?.(), []);

  const grab = useCallback(
    (id: string, event: ThreeEvent<PointerEvent>) => {
      const native = event.nativeEvent;
      if (!latest.current.enabled) return;
      if (native.pointerType === "mouse" && native.button !== 0) return;
      stopCurrent.current?.();

      const origin = { x: native.clientX, y: native.clientY };
      const touch = native.pointerType !== "mouse";
      const raycaster = new Raycaster();
      let active = false;
      let index = -1;
      let timer: ReturnType<typeof setTimeout> | undefined;

      const update = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect();
        raycaster.setFromCamera(
          new Vector2(
            ((clientX - rect.left) / rect.width) * 2 - 1,
            -((clientY - rect.top) / rect.height) * 2 + 1,
          ),
          camera,
        );
        const world = raycaster.ray.intersectPlane(WALL, new Vector3());
        if (!world) return;
        point.current = { id, x: world.x, y: world.y };
        index = latest.current.indexAt(id, world.x, world.y);
        setDrag((current) =>
          current && current.id === id && current.index === index
            ? current
            : { id, index },
        );
        invalidate();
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
          clickBlocked.current = true;
          setTimeout(() => (clickBlocked.current = false), 80);
          if (drop && index >= 0) latest.current.onDrop(id, index);
        }
        point.current = null;
        setDrag(null);
        invalidate();
      };
      const onMove = (move: globalThis.PointerEvent) => {
        if (!active) {
          const moved = Math.hypot(
            move.clientX - origin.x,
            move.clientY - origin.y,
          );
          if (touch) {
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
    },
    [camera, canvas, invalidate],
  );

  return { point, drag, grab, wasDragged: () => clickBlocked.current };
}
