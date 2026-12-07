"use client";

import { useMemo, useState } from "react";
import { readingsOf, undatedReadCount, yearsOf } from "@/lib/stats";
import { useLibraryBooks } from "./useLibraryBooks";

/**
 * What the statistics page needs: her finished readings (never the demo books)
 * and the year being shown, which starts at the latest year with a reading.
 *
 * @returns The readings, the count of read books with no date, the year and `setYear`.
 */
export function useStats() {
  const { books, demo, loading, failed } = useLibraryBooks();
  const [chosen, setChosen] = useState<number | null>(null);
  const own = useMemo(() => (demo ? [] : books), [demo, books]);
  const readings = useMemo(() => readingsOf(own), [own]);
  const years = yearsOf(readings);
  // A year she picked that no longer has readings falls back to the latest one.
  const year =
    chosen !== null && years.includes(chosen)
      ? chosen
      : (years[0] ?? new Date().getFullYear());

  return {
    readings,
    undated: undatedReadCount(own),
    year,
    setYear: setChosen,
    demo,
    loading,
    failed,
  };
}
