"use client";

import { useState } from "react";
import { readTokenColors } from "@/lib/tokenColors";

/**
 * The colours of some design tokens, read when the component first shows in
 * the browser. Use it for tokens that do not change with the time of day (the
 * room, the books).
 *
 * @param tokens - Token names without the `--`.
 * @returns The colours as `#rrggbb`, or `null` on the server.
 */
export function useTokenColors<T extends string>(
  tokens: readonly T[],
): Record<T, string> | null {
  const [colors] = useState(() =>
    typeof document === "undefined" ? null : readTokenColors(tokens),
  );
  return colors;
}
