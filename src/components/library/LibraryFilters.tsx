"use client";

import { buttonStyles } from "../ui/buttonStyles";
import { useTranslations } from "next-intl";
import { bookStatusSchema, type BookStatus } from "@/lib/books";
import type { BookFilters } from "@/lib/filterBooks";
import type { Series } from "@/lib/series";
import { isGenre } from "@/lib/genres";
import { SORT_KEYS, type SortKey } from "@/lib/sortBooks";
import { Dropdown } from "../ui/Dropdown";

/**
 * A search box and two dropdowns, to filter by status and by genre. Every
 * view of the library uses the same ones. It only shows the filters and sends
 * events; the logic is in `useLibraryFilters`.
 */
export function LibraryFilters({
  filters,
  genres,
  series,
  active,
  sort,
  onSort,
  onQuery,
  onToggleStatus,
  onGenre,
  onSeries,
  onClear,
}: {
  filters: BookFilters;
  /** Every genre that exists in the library. */
  genres: string[];
  /** Her series, to filter by. */
  series: Series[];
  /** Whether any filter is on (shows "Clear filters"). */
  active: boolean;
  sort: SortKey;
  onSort: (sort: SortKey) => void;
  onQuery: (query: string) => void;
  onToggleStatus: (status: BookStatus) => void;
  onGenre: (genre: string | null) => void;
  onSeries: (seriesId: string | null) => void;
  onClear: () => void;
}) {
  const t = useTranslations("Library");
  const genreNames = useTranslations("Genres");
  // A genre of the list is named in the page's language; older free text is shown as it was saved.
  const genreLabel = (genre: string) =>
    isGenre(genre) ? genreNames(genre) : genre;
  const ALL = "";

  return (
    <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
      <input
        type="search"
        aria-label={t("search")}
        placeholder={t("searchPlaceholder")}
        value={filters.query}
        onChange={(event) => onQuery(event.target.value)}
        className="min-h-11 w-full rounded-card border border-border bg-surface px-4 font-serif text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-accent md:w-72"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Dropdown
          label={t("statusFilter")}
          summary={
            filters.statuses.length === 0
              ? ""
              : filters.statuses.length === 1
                ? t(`status.${filters.statuses[0]!}`)
                : t("nChosen", { count: filters.statuses.length })
          }
          multiple
          options={bookStatusSchema.options.map((status) => ({
            value: status,
            label: t(`status.${status}`),
            selected: filters.statuses.includes(status),
          }))}
          onChoose={(value) => onToggleStatus(bookStatusSchema.parse(value))}
        />
        {genres.length > 0 && (
          <Dropdown
            label={t("genreFilter")}
            summary={filters.genre ? genreLabel(filters.genre) : ""}
            options={[
              {
                value: ALL,
                label: t("allGenres"),
                selected: filters.genre === null,
              },
              ...[...genres]
                .sort((a, b) =>
                  genreLabel(a).localeCompare(genreLabel(b), undefined, {
                    sensitivity: "base",
                  }),
                )
                .map((genre) => ({
                  value: genre,
                  label: genreLabel(genre),
                  selected: filters.genre === genre,
                })),
            ]}
            onChoose={(value) => onGenre(value === ALL ? null : value)}
          />
        )}
        {series.length > 0 && (
          <Dropdown
            label={t("seriesFilter")}
            summary={series.find((s) => s.id === filters.seriesId)?.name ?? ""}
            options={[
              {
                value: ALL,
                label: t("allSeries"),
                selected: filters.seriesId === null,
              },
              ...[...series]
                .sort((a, b) =>
                  a.name.localeCompare(b.name, undefined, {
                    sensitivity: "base",
                  }),
                )
                .map((s) => ({
                  value: s.id,
                  label: s.name,
                  selected: filters.seriesId === s.id,
                })),
            ]}
            onChoose={(value) => onSeries(value === ALL ? null : value)}
          />
        )}
        <Dropdown
          label={t("sortBy")}
          summary={sort === "custom" ? "" : t(`sort.${sort}`)}
          options={SORT_KEYS.map((key) => ({
            value: key,
            label: t(`sort.${key}`),
            selected: sort === key,
          }))}
          onChoose={(value) => {
            const key = SORT_KEYS.find((k) => k === value);
            if (key) onSort(key);
          }}
        />
        {active && (
          <button
            type="button"
            onClick={onClear}
            className={buttonStyles.quiet}
          >
            {t("clearFilters")}
          </button>
        )}
      </div>
    </div>
  );
}
