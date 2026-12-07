"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

/**
 * A "Delete book" button that asks first, in a small alert over the page. A deleted book cannot be
 * brought back, so the question names the book and the safe answer ("Keep it") comes first.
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

  return (
    <>
      <button
        type="button"
        onClick={() => setAsking(true)}
        aria-haspopup="dialog"
        className={buttonStyles.danger}
      >
        {t("delete")}
      </button>
      {asking && (
        <ConfirmDialog
          title={t("delete")}
          message={t("deleteAsk", { title })}
          cancelLabel={t("deleteNo")}
          confirmLabel={t("deleteYes")}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            onDelete();
          }}
        />
      )}
    </>
  );
}
