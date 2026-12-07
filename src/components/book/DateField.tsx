"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId } from "react";
import {
  changeDatePart,
  daysInMonth,
  splitDate,
  yearChoices,
  type DateParts,
} from "@/lib/dateParts";

const select =
  "min-h-11 w-full rounded-card border border-border bg-surface px-2 font-sans text-base text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger";

/**
 * A date as three choices, always in the same order (day, month, year), whatever
 * the phone's own date format is. A day that a month does not have is not offered,
 * and the day moves to the month's last day when the month changes. It holds the date as
 * text (`YYYY-MM-DD`, with the parts not chosen yet left empty), so a half-filled date is
 * kept and shown, and refused when saving.
 */
export function DateField({
  label,
  value,
  error,
  onChange,
}: {
  label: string;
  value: string;
  /** What is wrong with the date, if anything. */
  error?: string;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("Book.date");
  const locale = useLocale();
  const id = useId();
  const parts = splitDate(value);
  const month = (m: number) =>
    new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(
      new Date(Date.UTC(2026, m - 1, 1)),
    );
  const days = daysInMonth(
    parts.year ? Number(parts.year) : undefined,
    parts.month ? Number(parts.month) : 1,
  );
  // A year typed before (an old book) may be outside the list: it stays a choice.
  const years = yearChoices();
  if (parts.year && !years.includes(Number(parts.year))) {
    years.push(Number(parts.year));
    years.sort((a, b) => b - a);
  }
  const part = (
    key: keyof DateParts,
    name: string,
    options: { value: string; label: string }[],
  ) => (
    <label className="flex min-w-0 flex-1 flex-col gap-1 font-sans text-xs text-muted">
      {name}
      <select
        value={parts[key] === "" ? "" : String(Number(parts[key]))}
        aria-invalid={error !== undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) =>
          onChange(changeDatePart(value, key, event.target.value))
        }
        className={select}
      >
        <option value="">—</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <fieldset className="flex min-w-0 flex-col gap-1">
      <legend className="font-sans text-sm text-foreground">{label}</legend>
      <div className="flex gap-2">
        {part(
          "day",
          t("day"),
          Array.from({ length: days }, (_, i) => ({
            value: String(i + 1),
            label: String(i + 1),
          })),
        )}
        {part(
          "month",
          t("month"),
          Array.from({ length: 12 }, (_, i) => ({
            value: String(i + 1),
            label: month(i + 1),
          })),
        )}
        {part(
          "year",
          t("year"),
          years.map((year) => ({ value: String(year), label: String(year) })),
        )}
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="font-sans text-sm text-danger"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
