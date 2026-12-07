"use client";

import { useTranslations } from "next-intl";
import { buttonStyles } from "@/components/ui/buttonStyles";

/**
 * "Find the missing covers": how many of her books have no cover, and the button
 * that looks for them (it proposes, she confirms). It only shows and sends events.
 */
export function MissingCoversPanel({
  count,
  busy,
  onFind,
}: {
  /** How many of her books have no cover. */
  count: number;
  /** Whether a search is going on. */
  busy: boolean;
  onFind: () => void;
}) {
  const t = useTranslations("Backup.missing");

  return (
    <section aria-labelledby="missing-title" className="flex flex-col gap-3">
      <h2 id="missing-title" className="font-serif text-2xl font-bold">
        {t("title")}
      </h2>
      <p className="font-serif text-muted">{t("intro")}</p>
      <p className="font-sans text-sm text-muted">
        {count === 0 ? t("none") : t("count", { count })}
      </p>
      <button
        type="button"
        disabled={count === 0 || busy}
        onClick={onFind}
        className={`${buttonStyles.outline} w-fit`}
      >
        {t("button")}
      </button>
    </section>
  );
}
