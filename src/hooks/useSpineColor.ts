"use client";

import { useEffect, useState } from "react";
import { spineColorForCover } from "@/lib/spineColorFor";

/**
 * The colour a cover gives the spine, for a preview while she fills in the
 * form. It waits a moment after the cover stops changing, so typing an
 * address does not fetch an image for every letter.
 *
 * @param cover - The cover she chose (`coverImage`) or the address (`coverUrl`).
 * @returns A `#rrggbb`, or `undefined` while it is not known (no cover, still being read, or it could not be read).
 */
export function useSpineColor(cover: {
  coverImage: string;
  coverUrl: string;
}): string | undefined {
  const address = /^https?:\/\/\S+$/.test(cover.coverUrl.trim())
    ? cover.coverUrl.trim()
    : "";
  const source = cover.coverImage || address;
  const [found, setFound] = useState<{
    source: string;
    color: string | null;
  }>();

  useEffect(() => {
    if (!source) return;
    let alive = true;
    const timer = setTimeout(() => {
      void spineColorForCover(
        source.startsWith("data:")
          ? { coverImage: source }
          : { coverUrl: source },
      ).then((color) => {
        if (alive) setFound({ source, color });
      });
    }, 500);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [source]);

  return found?.source === source ? (found.color ?? undefined) : undefined;
}
