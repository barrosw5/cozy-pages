"use client";

import { useTranslations } from "next-intl";
import { useState, type KeyboardEvent } from "react";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { Dropdown } from "@/components/ui/Dropdown";
import type { Book } from "@/lib/books";
import {
  formatRanges,
  seriesProgress,
  type Series,
  type SeriesInput,
} from "@/lib/series";

/** What the form needs to offer series: the ones she has, her books (to know what is missing) and how to make a new one. */
export type SeriesTools = {
  series: Series[];
  books: Book[];
  /** Makes the series and returns its id, or `null` if it could not be made. */
  onCreate: (input: SeriesInput) => string | null;
};

const NEW = "__new__";
const control =
  "min-h-11 w-full rounded-card border border-border bg-surface px-3 font-sans text-base text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger";

/**
 * Chooses the series a book belongs to from the ones she has, or makes a new
 * one on the spot (a name and, if she knows it, how many volumes it has). When a
 * series is chosen it says what she has of it and what is missing, and the number
 * of the next volume is offered. It only shows and sends events.
 */
export function SeriesPicker({
  tools,
  value,
  bookId,
  onChange,
  onVolumeSuggestion,
}: {
  tools: SeriesTools;
  /** The id of the series chosen (empty: none). */
  value: string;
  /** The book being edited (its own volume does not count as owned twice), if it has an id yet. */
  bookId?: string;
  onChange: (seriesId: string) => void;
  /** Called with the number of the lowest volume she is missing when a series is chosen. */
  onVolumeSuggestion: (volume: number) => void;
}) {
  const t = useTranslations("Book.series");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [total, setTotal] = useState("");
  const [problem, setProblem] = useState(false);
  const chosen = tools.series.find((series) => series.id === value);
  const progress = chosen
    ? seriesProgress(
        chosen,
        tools.books.filter((book) => book.id !== bookId),
      )
    : null;

  const choose = (next: string) => {
    if (next === NEW) {
      setCreating(true);
      return;
    }
    setCreating(false);
    onChange(next);
    const picked = tools.series.find((series) => series.id === next);
    if (picked) {
      const missing = seriesProgress(
        picked,
        tools.books.filter((book) => book.id !== bookId),
      ).missing[0];
      if (missing !== undefined) onVolumeSuggestion(missing);
    }
  };

  const create = () => {
    const totalVolumes = /^[0-9]+$/.test(total.trim())
      ? Number(total)
      : undefined;
    const made = tools.onCreate({ name, totalVolumes });
    if (!made) {
      setProblem(true);
      return;
    }
    setProblem(false);
    setCreating(false);
    setName("");
    setTotal("");
    onChange(made);
    onVolumeSuggestion(1);
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="font-sans text-sm text-foreground">{t("label")}</p>
      <Dropdown
        variant="field"
        label={t("label")}
        summary={creating ? t("create") : (chosen?.name ?? t("none"))}
        options={[
          { value: "", label: t("none"), selected: !creating && value === "" },
          ...tools.series.map((series) => ({
            value: series.id,
            label: series.name,
            selected: !creating && value === series.id,
          })),
          { value: NEW, label: t("create"), selected: creating },
        ]}
        onChoose={choose}
      />
      {progress && chosen && (
        <p className="font-sans text-sm text-muted">
          {chosen.totalVolumes !== undefined
            ? t("progress", {
                have: progress.owned.length,
                total: chosen.totalVolumes,
              })
            : t("progressNoTotal", { have: progress.owned.length })}
          {progress.missing.length > 0 &&
            ` ${t("missing", { list: formatRanges(progress.missing) })}`}
          {progress.complete && ` ${t("complete")}`}
        </p>
      )}
      {creating && (
        // Not a form of its own (it sits inside the book's form): Enter makes the series instead of saving the book.
        <div
          role="group"
          aria-label={t("create")}
          onKeyDown={(event: KeyboardEvent) => {
            if (event.key === "Enter") {
              event.preventDefault();
              create();
            }
          }}
          className="flex flex-col gap-3 rounded-card border border-border bg-background p-3"
        >
          <label className="flex flex-col gap-1 font-sans text-sm">
            {t("name")}
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={problem}
              className={control}
            />
          </label>
          <label className="flex flex-col gap-1 font-sans text-sm">
            {t("total")}
            <input
              type="text"
              inputMode="numeric"
              value={total}
              onChange={(event) => setTotal(event.target.value)}
              className={control}
            />
            <span className="text-xs text-muted">{t("totalHint")}</span>
          </label>
          {problem && (
            <p role="alert" className="font-sans text-sm text-danger">
              {t("problem")}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={create}
              className={buttonStyles.primary}
            >
              {t("createButton")}
            </button>
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setProblem(false);
              }}
              className={buttonStyles.quiet}
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
