"use client";

import { useState } from "react";
import { finishDays, type FinishedReading } from "@/lib/stats";

/** A month of a year, with the month from 0 (January) to 11. */
export type CalendarMonth = { year: number; month: number };

/**
 * The month the reading calendar shows, and the days of it she finished a book on. It
 * starts at the month of her last finished book (or the current month when there is none)
 * and moves a month at a time.
 *
 * @param readings - Every finished reading.
 * @param today - The current date, for a library with no readings.
 */
export function useCalendarMonth(
  readings: readonly FinishedReading[],
  today: Date = new Date(),
): CalendarMonth & {
  days: number[];
  step: (by: number) => void;
} {
  const last = readings.at(-1)?.finishedAt;
  const [shown, setShown] = useState<CalendarMonth>(() =>
    last
      ? { year: Number(last.slice(0, 4)), month: Number(last.slice(5, 7)) - 1 }
      : { year: today.getFullYear(), month: today.getMonth() },
  );
  return {
    ...shown,
    days: finishDays(readings, shown.year, shown.month),
    step: (by) =>
      setShown((now) => {
        const index = now.year * 12 + now.month + by;
        return {
          year: Math.floor(index / 12),
          month: ((index % 12) + 12) % 12,
        };
      }),
  };
}
