"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { buttonStyles } from "@/components/ui/buttonStyles";
import type { Series, SeriesInput } from "@/lib/series";

/**
 * Changes a series: its name, how many volumes it has, or deletes it (its books stay, with their
 * volume number, and just leave the series). It sends what she chose and closes; it does not know the database.
 */
export function SeriesDialog({
  series,
  onSave,
  onRemove,
  onClose,
}: {
  series: Series;
  onSave: (input: SeriesInput) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("Library.series");
  const [name, setName] = useState(series.name);
  const [total, setTotal] = useState(series.totalVolumes?.toString() ?? "");
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState(false);
  const control =
    "min-h-11 w-full rounded-card border border-border bg-surface px-3 font-sans text-base text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger";

  return (
    <Modal title={t("editTitle")} onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const trimmed = total.trim();
          if (
            name.trim() === "" ||
            (trimmed !== "" && !/^[0-9]+$/.test(trimmed))
          ) {
            setProblem(true);
            return;
          }
          onSave({
            name,
            totalVolumes: trimmed === "" ? undefined : Number(trimmed),
          });
          onClose();
        }}
        className="flex flex-col gap-4"
      >
        <label className="flex flex-col gap-1 font-sans text-sm">
          {t("name")}
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={problem && name.trim() === ""}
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
        </label>
        {problem && (
          <p role="alert" className="font-sans text-sm text-danger">
            {t("problemEdit")}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={buttonStyles.primary}>
            {t("save")}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={buttonStyles.quiet}
          >
            {t("cancel")}
          </button>
        </div>
      </form>
      <div className="border-t border-border pt-4">
        {asking ? (
          <div
            role="alertdialog"
            aria-label={t("remove")}
            className="flex flex-col gap-3"
          >
            <p className="font-serif">
              {t("removeAsk", { name: series.name })}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setAsking(false)}
                className={buttonStyles.outline}
              >
                {t("removeNo")}
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemove();
                  onClose();
                }}
                className={`${buttonStyles.danger} bg-danger text-background`}
              >
                {t("removeYes")}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAsking(true)}
            className={buttonStyles.danger}
          >
            {t("remove")}
          </button>
        )}
      </div>
    </Modal>
  );
}
