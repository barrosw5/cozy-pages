"use client";

import { useLocale } from "next-intl";

/**
 * Twelve columns, one per month, as tall as the books finished that month. The
 * number is written above each column that has books, and the month's name
 * (short, in the page's language) below. It is a list, so a screen reader hears each month.
 */
export function MonthBars({
  label,
  counts,
}: {
  /** What the chart shows (read by screen readers). */
  label: string;
  /** Books finished in each month; January is first. */
  counts: number[];
}) {
  const locale = useLocale();
  const max = Math.max(1, ...counts);
  const month = (index: number, style: "short" | "narrow") =>
    new Intl.DateTimeFormat(locale, { month: style, timeZone: "UTC" }).format(
      new Date(Date.UTC(2026, index, 1)),
    );

  return (
    <ol
      aria-label={label}
      className="grid h-40 grid-cols-12 items-end gap-1 border-b border-border sm:gap-2"
    >
      {counts.map((count, index) => (
        <li
          key={index}
          className="flex h-full flex-col items-center justify-end gap-1 font-sans text-xs"
        >
          <span className="font-medium">{count > 0 ? count : ""}</span>
          <span
            aria-hidden="true"
            className="w-full max-w-6 origin-bottom animate-grow-y rounded-t-card bg-accent"
            style={{
              height: `${(count / max) * 100}%`,
              minHeight: count > 0 ? "0.25rem" : 0,
            }}
          />
          <span className="sr-only">
            {month(index, "short")}: {count}
          </span>
          <span aria-hidden="true" className="-mb-5 h-5 text-muted">
            <span className="sm:hidden">{month(index, "narrow")}</span>
            <span className="max-sm:hidden">{month(index, "short")}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
