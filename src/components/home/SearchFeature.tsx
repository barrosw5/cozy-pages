"use client";

import { useLocale, useTranslations } from "next-intl";
import { BookGrid } from "@/components/library/BookGrid";
import { LibraryFilters } from "@/components/library/LibraryFilters";
import { useLibraryFilters } from "@/hooks/useLibraryFilters";
import { demoBooksForLocale } from "@/lib/demoBooks";
import { FeatureSection } from "./FeatureSection";

/** How many results show under the filters (the box would grow too tall otherwise). */
const SHOWN = 6;

/**
 * "Find any book in a moment": the app's own search box, status and genre
 * filters and sorting, over the sample books, with the app's own cards for the results.
 */
export function SearchFeature() {
  const t = useTranslations("Home.search");
  const books = demoBooksForLocale(useLocale());
  const search = useLibraryFilters(books);

  return (
    <FeatureSection
      id="search"
      eyebrow={t("eyebrow")}
      title={t("title")}
      text={t("text")}
    >
      <div className="flex flex-col gap-4">
        <LibraryFilters
          filters={search.filters}
          genres={search.genres}
          series={[]}
          active={search.active}
          sort={search.sort}
          onSort={search.setSort}
          onQuery={search.setQuery}
          onToggleStatus={search.toggleStatus}
          onGenre={search.setGenre}
          onSeries={search.setSeries}
          onClear={search.clear}
        />
        <p role="status" className="font-sans text-sm tabular-nums text-muted">
          {search.results.length === 0
            ? t("none")
            : t("results", { count: search.results.length })}
        </p>
        <div className="min-h-96">
          <BookGrid books={search.results.slice(0, SHOWN)} compact />
        </div>
      </div>
    </FeatureSection>
  );
}
