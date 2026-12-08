"use client";

import { useTranslations } from "next-intl";
import { Dropdown } from "@/components/ui/Dropdown";
import type { Series } from "@/lib/series";

/**
 * The search box and the collection choice of the list page, beside the menu in the corner.
 * It only shows them and sends events; the logic is in `useLibraryFilters`.
 */
export function ListToolbar({
  searchId,
  query,
  series,
  seriesId,
  onQuery,
  onSeries,
}: {
  /** The id of the search box, so the "/" shortcut can focus it. */
  searchId?: string;
  query: string;
  /** Her collections, to filter by (the choice shows only when she has some). */
  series: Series[];
  seriesId: string | null;
  onQuery: (query: string) => void;
  onSeries: (seriesId: string | null) => void;
}) {
  const t = useTranslations("Library");
  const ALL = "";

  return (
    <>
      <input
        id={searchId}
        type="search"
        aria-keyshortcuts="/"
        aria-label={t("search")}
        placeholder={t("searchPlaceholder")}
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        className="min-h-11 w-40 rounded-card border border-border bg-surface px-4 font-serif text-foreground shadow-lg placeholder:text-muted focus-visible:ring-2 focus-visible:ring-accent sm:w-64"
      />
      {series.length > 0 && (
        <Dropdown
          label={t("seriesFilter")}
          summary={series.find((s) => s.id === seriesId)?.name ?? ""}
          options={[
            { value: ALL, label: t("allSeries"), selected: seriesId === null },
            ...[...series]
              .sort((a, b) =>
                a.name.localeCompare(b.name, undefined, {
                  sensitivity: "base",
                }),
              )
              .map((s) => ({
                value: s.id,
                label: s.name,
                selected: seriesId === s.id,
              })),
          ]}
          onChoose={(value) => onSeries(value === ALL ? null : value)}
        />
      )}
    </>
  );
}
