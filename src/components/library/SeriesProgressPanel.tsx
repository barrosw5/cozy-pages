"use client";

import { useTranslations } from "next-intl";
import { buttonStyles } from "@/components/ui/buttonStyles";
import type { Book } from "@/lib/books";
import { formatRanges, seriesProgress, type Series } from "@/lib/series";

/**
 * What she has of the series she is looking at: how many volumes of how many, and which ones
 * are missing. It only shows; "Edit" asks to change the series.
 */
export function SeriesProgressPanel({
  series,
  books,
  onEdit,
}: {
  series: Series;
  books: Book[];
  onEdit?: () => void;
}) {
  const t = useTranslations("Library.series");
  const progress = seriesProgress(series, books);

  return (
    <div
      role="status"
      className="mx-4 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-card border border-border bg-surface px-4 py-2 font-sans text-sm md:mx-6"
    >
      <p className="min-w-0 flex-1">
        <span className="font-serif font-bold">{series.name}</span>{" "}
        {progress.total !== undefined
          ? t("progress", {
              have: progress.owned.length,
              total: progress.total,
            })
          : t("progressNoTotal", { have: progress.owned.length })}
        {progress.missing.length > 0 &&
          ` ${t("missing", { list: formatRanges(progress.missing) })}`}
        {progress.complete && ` ${t("complete")}`}
      </p>
      {onEdit && (
        <button type="button" onClick={onEdit} className={buttonStyles.quiet}>
          {t("edit")}
        </button>
      )}
    </div>
  );
}
