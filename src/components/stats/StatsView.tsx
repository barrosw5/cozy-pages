"use client";

import { useTranslations } from "next-intl";
import { useStats } from "@/hooks/useStats";
import type { Book } from "@/lib/books";
import { FavoriteBook } from "./FavoriteBook";
import { GenrePie } from "./GenrePie";
import { ThisYear } from "./ThisYear";
import { TopAuthors } from "./TopAuthors";

/**
 * Her reading in a few pictures: the books and pages she finished this year, the authors she
 * read most, her favourite book and the genres. It puts the pieces together; the counting is in
 * `lib/stats`.
 */
export function StatsView({ books }: { books: Book[] }) {
  const t = useTranslations("Stats");
  const stats = useStats(books);

  if (stats.readings.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 px-4 pb-4 pt-3 md:p-4">
        <p role="status" className="font-serif text-muted">
          {t("empty")}
        </p>
        {stats.undated > 0 && (
          <p className="font-sans text-sm text-muted">
            {t("undated", { count: stats.undated })}
          </p>
        )}
      </div>
    );
  }

  return (
    // On a phone, 6 px above the first title (32 px high) centres it on the account button (44 px).
    <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 pb-4 pt-1.5 md:grid-cols-2 md:gap-x-16 md:p-6">
      <div className="flex flex-col gap-10">
        <ThisYear totals={stats.thisYear} />
        <TopAuthors authors={stats.authors} />
      </div>
      <div className="flex flex-col gap-8">
        <FavoriteBook book={stats.favorite} />
        <GenrePie genres={stats.genres.genres} others={stats.genres.others} />
      </div>
      <p className="font-sans text-sm text-muted md:col-span-2">
        {t("howWeCount")}
        {stats.undated > 0 && ` ${t("undated", { count: stats.undated })}`}
      </p>
    </div>
  );
}
