"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

/**
 * A "Delete book" button that asks first. A deleted book cannot be brought
 * back, so the question names the book and the safe answer ("Keep it") comes first.
 */
export function DeleteBook({
  title,
  onDelete,
}: {
  title: string;
  onDelete: () => void;
}) {
  const t = useTranslations("Book");
  const [asking, setAsking] = useState(false);
  const button =
    "min-h-11 rounded-card px-4 font-sans text-sm focus-visible:ring-2 focus-visible:ring-accent";

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className={`${button} border border-danger text-danger hover:bg-surface`}
      >
        {t("delete")}
      </button>
    );
  }

  return (
    <div
      role="alertdialog"
      aria-label={t("delete")}
      className="flex flex-col gap-3 rounded-card border border-danger p-4"
    >
      <p className="font-serif">{t("deleteAsk", { title })}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          autoFocus
          onClick={() => setAsking(false)}
          className={`${button} border border-border hover:bg-surface`}
        >
          {t("deleteNo")}
        </button>
        <button
          type="button"
          onClick={onDelete}
          className={`${button} bg-danger text-accent-foreground`}
        >
          {t("deleteYes")}
        </button>
      </div>
    </div>
  );
}
