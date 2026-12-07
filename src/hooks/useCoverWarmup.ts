"use client";

import { useEffect } from "react";
import type { Book } from "@/lib/books";
import { coverSource } from "@/lib/cover";
import { coverKey } from "@/lib/coverKey";
import { warmCovers } from "@/lib/coverCache";

/**
 * Keeps the covers of her books on the device as soon as the library is on screen (in the idle
 * moments, a few at a time), so no page waits for a picture: the shelf and the list find them ready.
 *
 * @param books - Her books.
 */
export function useCoverWarmup(books: Book[]): void {
  const key = coverKey(books);
  useEffect(() => {
    const urls = books.flatMap((book) => coverSource(book) ?? []);
    if (urls.length === 0) return;
    const start = () => void warmCovers(urls);
    // Not while the first frames of the page are drawn.
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 500);
    return () => clearTimeout(id);
    // `key` stands for the books' covers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
