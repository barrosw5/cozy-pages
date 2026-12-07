import { useTranslations } from "next-intl";

const button =
  "min-h-11 rounded-card border border-foreground px-4 font-sans text-sm font-medium text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-foreground";

/**
 * The export part of the backup page: two buttons that download the library.
 * It only shows and sends events; with only demo books there is nothing of hers to export.
 */
export function ExportPanel({
  count,
  demo,
  onJson,
  onCsv,
}: {
  /** How many of her books there are. */
  count: number;
  /** Whether the library only holds the demo books. */
  demo: boolean;
  onJson: () => void;
  onCsv: () => void;
}) {
  const t = useTranslations("Backup");
  const empty = demo || count === 0;

  return (
    <section aria-labelledby="export-title" className="flex flex-col gap-3">
      <h2 id="export-title" className="font-serif text-2xl font-bold">
        {t("exportTitle")}
      </h2>
      <p className="font-serif text-muted">{t("exportIntro")}</p>
      <p className="font-sans text-sm text-muted">
        {demo ? t("exportDemo") : t("exportCount", { count })}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={empty}
          onClick={onJson}
          className={button}
        >
          {t("exportJson")}
        </button>
        <button
          type="button"
          disabled={empty}
          onClick={onCsv}
          className={button}
        >
          {t("exportCsv")}
        </button>
      </div>
    </section>
  );
}
