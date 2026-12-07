"use client";

import { useTranslations } from "next-intl";
import { useStats } from "@/hooks/useStats";
import type { Book } from "@/lib/books";
import { FavoriteBook } from "./FavoriteBook";
import { GenrePie } from "./GenrePie";
import { ReadingCalendar } from "./ReadingCalendar";
import { TopAuthors } from "./TopAuthors";
import { YearMostRead } from "./YearMostRead";

/**
 * Her reading in a few pictures: the authors she read most, her favourite book, the genres,
 * the year she read most in, and a calendar of the days she finished a book. It puts the pieces
 * together; the counting is in `lib/stats`.
 */
export function StatsView({ books }: { books: Book[] }) {
  const t = useTranslations("Stats");
  const stats = useStats(books);

  if (stats.readings.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 p-4">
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
    <div className="mx-auto grid w-full max-w-5xl gap-10 p-4 md:grid-cols-2 md:gap-x-16 md:p-6">
      <TopAuthors authors={stats.authors} />
      <div className="flex flex-col gap-8">
        <FavoriteBook book={stats.favorite} />
        <GenrePie genres={stats.genres.genres} others={stats.genres.others} />
      </div>
      <YearMostRead busiest={stats.busiestYear} />
      <ReadingCalendar readings={stats.readings} />
      <p className="font-sans text-sm text-muted md:col-span-2">
        {t("howWeCount")}
        {stats.undated > 0 && ` ${t("undated", { count: stats.undated })}`}
      </p>
    </div>
  );
}
