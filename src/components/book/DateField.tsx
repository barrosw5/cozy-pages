"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId } from "react";
import { Dropdown } from "@/components/ui/Dropdown";
import {
  changeDatePart,
  daysInMonth,
  splitDate,
  yearChoices,
  type DateParts,
} from "@/lib/dateParts";

/**
 * A date as three choices, always in the same order (day, month, year), whatever
 * the phone's own date format is. Only the year is needed: the year alone, or the month
 * and the year, is a whole date, for when she does not remember the day. A day that a month
 * does not have is not offered, and the day moves to the month's last day when the month
 * changes. It holds the date as text (`YYYY-MM-DD`, `YYYY-MM` or `YYYY`; a date with no year,
 * or a day with no month, keeps its missing parts empty), so a half-filled date is kept and
 * shown, and refused when saving.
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
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <p className="font-sans text-xs text-muted">{name}</p>
      <Dropdown
        variant="field"
        label={name}
        placeholder="—"
        invalid={error !== undefined}
        summary={
          options.find((option) => option.value === String(Number(parts[key])))
            ?.label ?? ""
        }
        options={[
          { value: "", label: "—", selected: parts[key] === "" },
          ...options.map((option) => ({
            ...option,
            selected:
              parts[key] !== "" && option.value === String(Number(parts[key])),
          })),
        ]}
        onChoose={(next) => onChange(changeDatePart(value, key, next))}
      />
    </div>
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
      <p
        id={`${id}-message`}
        role={error ? "alert" : undefined}
        className={`font-sans text-sm ${error ? "text-danger" : "text-muted"}`}
      >
        {error ?? t("hint")}
      </p>
    </fieldset>
  );
}
