import { useFormatter, useTranslations } from "next-intl";
import type { YearTotals } from "@/lib/stats";

/**
 * What she read this year: how many books she finished and how many pages they had, with the
 * numbers written for her language. When some of those books have no page count, it says so,
 * so the pages add up with her own count.
 */
export function ThisYear({ totals }: { totals: YearTotals }) {
  const t = useTranslations("Stats");
  const format = useFormatter();

  return (
    <section aria-labelledby="stats-this-year" className="flex flex-col gap-3">
      <h2 id="stats-this-year" className="font-serif text-2xl font-bold">
        {t("thisYear", { year: totals.year })}
      </h2>
      {totals.books === 0 ? (
        <p className="font-serif italic text-muted">{t("noneThisYear")}</p>
      ) : (
        <>
          <dl className="flex flex-wrap gap-x-10 gap-y-4 font-serif">
            <div className="flex flex-col">
              <dt className="order-2 mt-1 font-sans text-sm text-muted">
                {t("booksRead", { count: totals.books })}
              </dt>
              <dd className="text-6xl font-bold leading-none tabular-nums">
                {format.number(totals.books)}
              </dd>
            </div>
            <div className="flex flex-col">
              <dt className="order-2 mt-1 font-sans text-sm text-muted">
                {t("pagesRead", { count: totals.pages })}
              </dt>
              <dd className="text-6xl font-bold leading-none tabular-nums">
                {format.number(totals.pages)}
              </dd>
            </div>
          </dl>
          {totals.withoutPages > 0 && (
            <p className="font-sans text-sm text-muted">
              {t("withoutPages", { count: totals.withoutPages })}
            </p>
          )}
        </>
      )}
    </section>
  );
}
