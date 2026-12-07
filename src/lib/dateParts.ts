/** A date being filled in, one part at a time. A part she has not chosen yet is an empty text. */
export type DateParts = { year: string; month: string; day: string };

/**
 * The years she can choose for a reading date: from next year back a hundred years.
 *
 * @param now - The current date (a parameter so tests can fix it).
 * @returns The years, newest first.
 */
export function yearChoices(now: Date = new Date()): number[] {
  const last = now.getFullYear() + 1;
  return Array.from({ length: 101 }, (_, i) => last - i);
}

/**
 * How many days a month has.
 *
 * @param year - The year, or `undefined` when not chosen (a leap year is assumed, so 29 February can be chosen first).
 * @param month - The month, 1 to 12.
 * @returns 28 to 31.
 */
export function daysInMonth(year: number | undefined, month: number): number {
  return new Date(Date.UTC(year ?? 2000, month, 0)).getUTCDate();
}

/**
 * Splits the text a date field holds (`YYYY-MM-DD`, with the parts not chosen
 * yet left empty, like `2026--` or `-03-`).
 *
 * @param value - The text.
 * @returns The three parts.
 */
export function splitDate(value: string): DateParts {
  const [year = "", month = "", day = ""] = value.split("-");
  return { year, month, day };
}

/**
 * Puts the parts back into the text of the date field. Nothing chosen is an
 * empty text (no date); a date with only some parts is kept (it shows what is
 * missing, and is refused when saving).
 *
 * @param parts - The parts.
 * @returns For example `2026-03-07`, `2026--` or `""`.
 */
export function joinDate({ year, month, day }: DateParts): string {
  if (!year && !month && !day) return "";
  return `${year}-${month.padStart(month ? 2 : 0, "0")}-${day.padStart(day ? 2 : 0, "0")}`;
}

/**
 * Changes one part. When the month or the year changes and the day no longer
 * exists in it (31 in a 30-day month), the day goes to the last day of the month.
 *
 * @param value - The text the field holds now.
 * @param part - Which part changed.
 * @param next - Its new value (empty to clear it).
 * @returns The new text.
 */
export function changeDatePart(
  value: string,
  part: keyof DateParts,
  next: string,
): string {
  const parts = { ...splitDate(value), [part]: next };
  if (parts.day && parts.month) {
    const max = daysInMonth(
      parts.year ? Number(parts.year) : undefined,
      Number(parts.month),
    );
    if (Number(parts.day) > max) parts.day = String(max);
  }
  return joinDate(parts);
}
