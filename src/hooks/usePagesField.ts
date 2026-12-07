"use client";

import { useState } from "react";
import { parsePageCount } from "@/lib/books";

/**
 * The state of a page-count field: what is typed, whether it is valid, and
 * saving it. The value is saved when the field loses focus or Enter is pressed,
 * and only if it is valid and different from what the book already has.
 *
 * @param pageCount - The book's page count now, if any.
 * @param onSave - Called with the new page count (`undefined` removes it).
 */
export function usePagesField(
  pageCount: number | undefined,
  onSave: (pageCount: number | undefined) => void,
): {
  text: string;
  invalid: boolean;
  change: (text: string) => void;
  commit: () => void;
} {
  const saved = pageCount === undefined ? "" : String(pageCount);
  const [typed, setTyped] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const text = typed ?? saved;

  return {
    text,
    invalid,
    change: (value) => {
      setTyped(value);
      setInvalid(false);
    },
    commit: () => {
      if (typed === null) return;
      const parsed = parsePageCount(typed);
      if (!parsed.ok) {
        setInvalid(true);
        return;
      }
      setTyped(null);
      if (parsed.value !== pageCount) onSave(parsed.value);
    },
  };
}
