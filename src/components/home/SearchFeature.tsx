"use client";

import { useLocale, useTranslations } from "next-intl";
import { BookGrid } from "@/components/library/BookGrid";
import { ListToolbar } from "@/components/library/ListToolbar";
import { SheetFilterMenu } from "@/components/library/SheetFilterMenu";
import { LIST_KINDS, useLibraryFilters } from "@/hooks/useLibraryFilters";
import { demoBooksForLocale } from "@/lib/demoBooks";
import { FeatureSection } from "./FeatureSection";

/** How many results show under the filters (the box would grow too tall otherwise). */
const SHOWN = 6;

/**
 * "Find any book in a moment": the app's own search box and status menu over the
 * sample books, with the app's own cards for the results.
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
        <div className="flex flex-wrap items-center gap-2">
          <SheetFilterMenu
            filter={search.listFilter}
            kinds={LIST_KINDS}
            onChange={search.setListFilter}
          />
          <ListToolbar
            query={search.query}
            series={[]}
            seriesId={null}
            onQuery={search.setQuery}
            onSeries={() => {}}
          />
        </div>
        <p role="status" className="font-sans text-sm tabular-nums text-muted">
          {search.listBooks.length === 0
            ? t("none")
            : t("results", { count: search.listBooks.length })}
        </p>
        <div className="min-h-96">
          <BookGrid books={search.listBooks.slice(0, SHOWN)} compact />
        </div>
      </div>
    </FeatureSection>
  );
}
