"use client";

import { useLocale, useTranslations } from "next-intl";
import { useCalendarMonth } from "@/hooks/useCalendarMonth";
import { buttonStyles } from "@/components/ui/buttonStyles";
import type { FinishedReading } from "@/lib/stats";

/** Chevron pointing left or right, for the month arrows. */
function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 fill-none stroke-current"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={direction === "left" ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
    </svg>
  );
}

/**
 * A month as a calendar, with a tick on every day she finished a book. The arrows go to the
 * month before and after. Weeks start on Monday.
 */
export function ReadingCalendar({
  readings,
}: {
  /** Every finished reading. */
  readings: FinishedReading[];
}) {
  const t = useTranslations("Stats");
  const locale = useLocale();
  const calendar = useCalendarMonth(readings);
  const dayCount = new Date(
    Date.UTC(calendar.year, calendar.month + 1, 0),
  ).getUTCDate();
  // Monday is the first column.
  const blanks =
    (new Date(Date.UTC(calendar.year, calendar.month, 1)).getUTCDay() + 6) % 7;
  const cells: (number | null)[] = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: dayCount }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );
  const monthName = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(calendar.year, calendar.month, 1)));
  // 2024-01-01 was a Monday.
  const weekdays = Array.from({ length: 7 }, (_, i) => ({
    short: new Intl.DateTimeFormat(locale, {
      weekday: "narrow",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2024, 0, 1 + i))),
    long: new Intl.DateTimeFormat(locale, {
      weekday: "long",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2024, 0, 1 + i))),
  }));

  return (
    <section aria-labelledby="stats-calendar" className="flex flex-col gap-3">
      <h2 id="stats-calendar" className="font-serif text-2xl font-bold">
        {t("calendar")}
      </h2>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => calendar.step(-1)}
          aria-label={t("previousMonth")}
          className={`${buttonStyles.quiet} px-2`}
        >
          <Chevron direction="left" />
        </button>
        <p
          role="status"
          className="font-serif text-lg font-bold first-letter:uppercase"
        >
          {monthName}
        </p>
        <button
          type="button"
          onClick={() => calendar.step(1)}
          aria-label={t("nextMonth")}
          className={`${buttonStyles.quiet} px-2`}
        >
          <Chevron direction="right" />
        </button>
      </div>
      <table className="w-full max-w-sm table-fixed border-collapse text-center font-sans text-sm">
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th
                key={day.long}
                scope="col"
                abbr={day.long}
                className="pb-1 font-normal text-muted"
              >
                {day.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, row) => (
            <tr key={row}>
              {week.map((day, column) => {
                const read = day !== null && calendar.days.includes(day);
                return (
                  <td
                    key={column}
                    className="h-10 border border-border align-middle"
                  >
                    {day !== null && (
                      <span className="flex flex-col items-center leading-none">
                        <span
                          className={read ? "text-xs text-muted" : "text-sm"}
                        >
                          {day}
                        </span>
                        {read && (
                          <span
                            aria-label={t("dayRead")}
                            className="font-bold text-accent"
                          >
                            ✓
                          </span>
                        )}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
