"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * The size of an element, kept up to date as it resizes. While the element is
 * hidden (no size) the last size is kept, so what depends on it does not reset.
 *
 * @param ref - The element to watch.
 * @returns The width and height in px, both 0 before it is measured.
 */
export function useElementSize(ref: RefObject<HTMLElement | null>): {
  width: number;
  height: number;
} {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (
        entry &&
        entry.contentRect.width > 0 &&
        entry.contentRect.height > 0
      ) {
        setSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
