"use client";

import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { useBackup } from "@/hooks/useBackup";
import { Link } from "@/i18n/navigation";
import { MAX_IMPORT_ROWS } from "@/lib/csvImport";
import { CoverSearchStatus } from "./CoverSearchStatus";
import { ExportPanel } from "./ExportPanel";
import { ImportPicker } from "./ImportPicker";
import { ImportPreview } from "./ImportPreview";

/**
 * The page to export her library and to import a sheet or restore a backup.
 * It puts the pieces together; what they do is in `useBackup`.
 */
export function BackupPage() {
  const t = useTranslations("Backup");
  const backup = useBackup();
  const { view } = backup;

  if (view.loading) {
    return (
      <p role="status" className="p-6 text-center font-serif italic text-muted">
        {t("loading")}
      </p>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <Link
          href="/library"
          className="w-fit rounded-card font-sans text-sm text-muted underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("back")}
        </Link>
        <LanguageToggle />
      </div>
      <h1 className="font-serif text-4xl font-bold leading-tight text-balance">
        {t("title")}
      </h1>
      <div aria-hidden="true" className="foil-rule" />

      <ExportPanel
        count={view.count}
        demo={view.demo}
        onJson={backup.exportJson}
        onCsv={backup.exportCsv}
      />
      <div aria-hidden="true" className="foil-rule" />

      <section aria-labelledby="import-title" className="flex flex-col gap-3">
        <h2 id="import-title" className="font-serif text-2xl font-bold">
          {t("importTitle")}
        </h2>
        <p className="font-serif text-muted">{t("importIntro")}</p>
        <ImportPicker onFile={(file) => void backup.chooseFile(file)} />
        {view.failure && (
          <p role="alert" className="font-serif text-danger">
            {t(`failure.${view.failure}`, { max: MAX_IMPORT_ROWS })}
          </p>
        )}
        {view.preview && (
          <ImportPreview
            {...view.preview}
            includeDuplicates={view.includeDuplicates}
            onColumn={backup.setColumn}
            onIncludeDuplicates={backup.setIncludeDuplicates}
            onConfirm={backup.confirm}
            onCancel={backup.cancel}
          />
        )}
        {view.added !== null && !view.preview && (
          <p role="status" className="font-serif">
            {t("added", { count: view.added })}
          </p>
        )}
        <CoverSearchStatus state={backup.covers} onStop={backup.stopCovers} />
      </section>
    </main>
  );
}
