"use client";

import { useSyncExternalStore } from "react";

let cached: boolean | undefined;

function detect(): boolean {
  if (cached === undefined) {
    const canvas = document.createElement("canvas");
    cached = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  }
  return cached;
}

/**
 * Whether this browser can draw 3D (WebGL).
 *
 * @returns `null` on the server, then true or false.
 */
export function useWebGL(): boolean | null {
  return useSyncExternalStore(
    () => () => {},
    detect,
    () => null,
  );
}
