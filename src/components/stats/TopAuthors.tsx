import { useTranslations } from "next-intl";
import type { AuthorCount } from "@/lib/stats";

/** The five authors she has read most, as a ranked list with the number of readings of each. */
export function TopAuthors({ authors }: { authors: AuthorCount[] }) {
  const t = useTranslations("Stats");

  return (
    <section aria-labelledby="stats-authors" className="flex flex-col gap-3">
      <h2 id="stats-authors" className="font-serif text-2xl font-bold">
        {t("topAuthors")}
      </h2>
      {authors.length === 0 ? (
        <p className="font-serif italic text-muted">{t("noAuthors")}</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {authors.map(({ author, count }, index) => (
            <li
              key={author}
              className="flex items-baseline gap-3 font-serif text-lg"
            >
              <span
                aria-hidden="true"
                className="w-5 text-right font-sans text-sm text-muted"
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">{author}</span>
              <span className="font-sans text-sm text-muted">
                {t("readings", { count })}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
