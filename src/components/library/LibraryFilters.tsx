"use client";

import { useTranslations } from "next-intl";
import { bookStatusSchema, type BookStatus } from "@/lib/books";
import type { BookFilters } from "@/lib/filterBooks";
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
  active,
  sort,
  onSort,
  onQuery,
  onToggleStatus,
  onGenre,
  onClear,
}: {
  filters: BookFilters;
  /** Every genre that exists in the library. */
  genres: string[];
  /** Whether any filter is on (shows "Clear filters"). */
  active: boolean;
  sort: SortKey;
  onSort: (sort: SortKey) => void;
  onQuery: (query: string) => void;
  onToggleStatus: (status: BookStatus) => void;
  onGenre: (genre: string | null) => void;
  onClear: () => void;
}) {
  const t = useTranslations("Library");
  const ALL = "";

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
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
            summary={filters.genre ?? ""}
            options={[
              {
                value: ALL,
                label: t("allGenres"),
                selected: filters.genre === null,
              },
              ...genres.map((genre) => ({
                value: genre,
                label: genre,
                selected: filters.genre === genre,
              })),
            ]}
            onChoose={(value) => onGenre(value === ALL ? null : value)}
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
            className="min-h-11 rounded-card px-3 font-sans text-sm text-muted underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t("clearFilters")}
          </button>
        )}
      </div>
    </div>
  );
}
