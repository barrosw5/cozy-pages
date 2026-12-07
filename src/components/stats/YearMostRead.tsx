import { useTranslations } from "next-intl";

/** The year she read the most in, big, with how many books it holds. */
export function YearMostRead({
  busiest,
}: {
  busiest: { year: number; count: number } | null;
}) {
  const t = useTranslations("Stats");

  return (
    <section aria-labelledby="stats-year" className="flex flex-col gap-3">
      <h2 id="stats-year" className="font-serif text-2xl font-bold">
        {t("yearMostRead")}
      </h2>
      {busiest === null ? (
        <p className="font-serif italic text-muted">{t("noYear")}</p>
      ) : (
        <p className="flex flex-col font-serif">
          <span className="text-6xl font-bold leading-none">
            {busiest.year}
          </span>
          <span className="mt-2 font-sans text-sm text-muted">
            {t("booksInYear", { count: busiest.count })}
          </span>
        </p>
      )}
    </section>
  );
}
