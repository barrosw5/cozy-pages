"use client";

import { useTranslations } from "next-intl";
import { Dropdown } from "@/components/ui/Dropdown";
import type { SheetFilter } from "@/lib/sheetFilter";

/** The value of a filter as a dropdown option: its kind, and the year for a year filter. */
const valueOf = (filter: SheetFilter) =>
  filter.kind === "year" ? `year:${filter.year}` : filter.kind;

/**
 * The menu in the top left corner of a sheet: it chooses which books the sheet
 * shows (all she has, the ones she is reading, TBR, read, the wishlist, or the ones
 * she finished in a year).
 */
export function SheetFilterMenu({
  filter,
  kinds,
  years = [],
  onChange,
}: {
  filter: SheetFilter;
  /** The kinds she can choose on this sheet, in order. */
  kinds: readonly Exclude<SheetFilter["kind"], "year">[];
  /** The years she can choose, when the sheet has the "year" choice (they come after the kinds). */
  years?: readonly number[];
  onChange: (filter: SheetFilter) => void;
}) {
  const t = useTranslations("Library.filter");
  const status = useTranslations("Library.status");
  const nameOf = (candidate: SheetFilter) =>
    candidate.kind === "year"
      ? t("year", { year: candidate.year })
      : candidate.kind === "all"
        ? t("all")
        : candidate.kind === "read"
          ? t("read")
          : candidate.kind === "tbr"
            ? status("owned")
            : status(candidate.kind);
  const choices: SheetFilter[] = [
    ...kinds.map((kind) => ({ kind }) as SheetFilter),
    ...years.map((year) => ({ kind: "year", year }) as SheetFilter),
  ];
  // A year she has no book in any more still shows as the one chosen.
  if (filter.kind === "year" && !years.includes(filter.year))
    choices.push(filter);

  return (
    <Dropdown
      label={t("label")}
      summary={nameOf(filter)}
      options={choices.map((choice) => ({
        value: valueOf(choice),
        label: nameOf(choice),
        selected: valueOf(choice) === valueOf(filter),
      }))}
      onChoose={(value) => {
        const chosen = choices.find((choice) => valueOf(choice) === value);
        if (chosen) onChange(chosen);
      }}
    />
  );
}
