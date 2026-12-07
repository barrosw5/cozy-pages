"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { buttonStyles } from "@/components/ui/buttonStyles";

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

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className={buttonStyles.danger}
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
          className={buttonStyles.outline}
        >
          {t("deleteNo")}
        </button>
        <button
          type="button"
          onClick={onDelete}
          className={`${buttonStyles.danger} bg-danger text-background`}
        >
          {t("deleteYes")}
        </button>
      </div>
    </div>
  );
}
