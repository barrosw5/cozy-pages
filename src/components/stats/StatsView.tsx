"use client";

import { useLocale, useTranslations } from "next-intl";
import { isGenre } from "@/lib/genres";
import type { FinishedReading } from "@/lib/stats";
import { booksPerYear, summarizeYear, yearsOf } from "@/lib/stats";
import { BarList } from "./BarList";
import { MonthBars } from "./MonthBars";
import { StatTile } from "./StatTile";

/**
 * Her reading in numbers, for one year at a time: books and pages, the mean
 * rating, how the year went month by month, which genres, and a few words of summary.
 * It only shows what it is given; the counting is in `lib/stats`.
 */
export function StatsView({
  readings,
  undated,
  year,
  onYear,
}: {
  /** Every finished reading (see `readingsOf`). */
  readings: FinishedReading[];
  /** How many read books have no finish date, so are not counted. */
  undated: number;
  /** The year shown. */
  year: number;
  onYear: (year: number) => void;
}) {
  const t = useTranslations("Stats");
  const genreNames = useTranslations("Genres");
  const locale = useLocale();
  const number = new Intl.NumberFormat(locale);
  const years = yearsOf(readings);
  const summary = summarizeYear(readings, year);

  if (readings.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <p role="status" className="font-serif text-muted">
          {t("empty")}
        </p>
        {undated > 0 && (
          <p className="font-sans text-sm text-muted">
            {t("undated", { count: undated })}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div
        role="radiogroup"
        aria-label={t("year")}
        className="flex flex-wrap gap-2"
      >
        {years.map((candidate) => (
          <label
            key={candidate}
            className="flex min-h-11 cursor-pointer items-center rounded-card border border-border px-4 font-sans text-sm transition-colors has-checked:border-accent has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent motion-reduce:transition-none"
          >
            <input
              type="radio"
              name="stats-year"
              checked={candidate === year}
              onChange={() => onYear(candidate)}
              className="sr-only"
            />
            {candidate}
          </label>
        ))}
      </div>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label={t("books")} value={number.format(summary.books)} />
        <StatTile
          label={t("pages")}
          value={number.format(summary.pages)}
          note={
            summary.withoutPages > 0
              ? t("withoutPages", { count: summary.withoutPages })
              : undefined
          }
        />
        <StatTile
          label={t("averageRating")}
          value={
            summary.averageRating === null
              ? "—"
              : new Intl.NumberFormat(locale, {
                  minimumFractionDigits: 1,
                }).format(summary.averageRating)
          }
        />
        <StatTile label={t("rereads")} value={number.format(summary.rereads)} />
      </dl>

      <section aria-labelledby="stats-summary" className="flex flex-col gap-2">
        <h2 id="stats-summary" className="font-serif text-2xl font-bold">
          {t("summaryTitle", { year })}
        </h2>
        <p className="font-serif">
          {t("summary", { books: summary.books, pages: summary.pages })}
        </p>
        <ul className="flex flex-col gap-1 font-serif">
          {summary.longest && (
            <li>
              {t("longest", {
                title: summary.longest.title,
                pages: summary.longest.pages,
              })}
            </li>
          )}
          {summary.shortest &&
            summary.shortest.title !== summary.longest?.title && (
              <li>
                {t("shortest", {
                  title: summary.shortest.title,
                  pages: summary.shortest.pages,
                })}
              </li>
            )}
          {summary.best && (
            <li>
              {t("best", {
                title: summary.best.title,
                rating: summary.best.rating,
              })}
            </li>
          )}
        </ul>
      </section>

      <section aria-labelledby="stats-months" className="flex flex-col gap-3">
        <h2 id="stats-months" className="font-serif text-2xl font-bold">
          {t("perMonth")}
        </h2>
        <MonthBars label={t("perMonth")} counts={summary.perMonth} />
        <div className="h-5" />
      </section>

      {summary.byGenre.length > 0 && (
        <section aria-labelledby="stats-genres" className="flex flex-col gap-3">
          <h2 id="stats-genres" className="font-serif text-2xl font-bold">
            {t("byGenre")}
          </h2>
          <BarList
            label={t("byGenre")}
            items={summary.byGenre.slice(0, 8).map(({ genre, count }) => ({
              key: genre,
              label: isGenre(genre) ? genreNames(genre) : genre,
              value: count,
            }))}
          />
        </section>
      )}

      {years.length > 1 && (
        <section aria-labelledby="stats-years" className="flex flex-col gap-3">
          <h2 id="stats-years" className="font-serif text-2xl font-bold">
            {t("perYear")}
          </h2>
          <BarList
            label={t("perYear")}
            items={booksPerYear(readings).map(({ year: y, count }) => ({
              key: String(y),
              label: String(y),
              value: count,
            }))}
          />
        </section>
      )}

      <p className="font-sans text-sm text-muted">{t("howWeCount")}</p>
      {undated > 0 && (
        <p className="font-sans text-sm text-muted">
          {t("undated", { count: undated })}
        </p>
      )}
    </div>
  );
}
