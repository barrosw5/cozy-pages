"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(pointer: coarse)";

/**
 * True on devices whose main pointer is a finger (phones and tablets). They
 * have less graphics memory, so the 3D scene draws lighter there.
 */
export function useTouchScreen(): boolean {
  return useSyncExternalStore(
    (listener) => {
      const query = window.matchMedia(QUERY);
      query.addEventListener("change", listener);
      return () => query.removeEventListener("change", listener);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
