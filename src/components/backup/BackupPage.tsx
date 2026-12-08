"use client";

import { StateMessage } from "@/components/shared/StateMessage";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { useBackup } from "@/hooks/useBackup";
import { MAX_IMPORT_ROWS } from "@/lib/csvImport";
import { CoverProposals } from "./CoverProposals";
import { CoverSearchStatus } from "./CoverSearchStatus";
import { ExportPanel } from "./ExportPanel";
import { ImportPicker } from "./ImportPicker";
import { ImportPreview } from "./ImportPreview";
import { MissingCoversPanel } from "./MissingCoversPanel";
import { BackLink } from "@/components/ui/BackLink";

/**
 * The page to export her library and to import a sheet or restore a backup.
 * It puts the pieces together; what they do is in `useBackup`.
 */
export function BackupPage() {
  const t = useTranslations("Backup");
  const backup = useBackup();
  const { view } = backup;
  const coversSection = useRef<HTMLDivElement>(null);
  const searching = backup.covers.search.status === "running";
  // When the search starts (from the button, or after an import), the page goes to where it is shown.
  useEffect(() => {
    if (searching) {
      coversSection.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }
  }, [searching]);

  if (view.loading) {
    return <StateMessage kind="loading">{t("loading")}</StateMessage>;
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <BackLink href="/library">{t("back")}</BackLink>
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
      </section>
      <div aria-hidden="true" className="foil-rule" />
      {/* The covers: the button, how far the search is, and what it found, together, so the bar is next to the button. */}
      <div ref={coversSection} className="flex flex-col gap-4">
        <MissingCoversPanel
          count={view.demo ? 0 : backup.covers.missing}
          busy={backup.covers.search.status === "running"}
          onFind={backup.findMissingCovers}
        />
        <CoverSearchStatus
          state={backup.covers.search}
          onStop={backup.stopCovers}
        />
        <CoverProposals
          proposals={backup.covers.proposals}
          selected={backup.covers.selected}
          unmatched={backup.covers.unmatched}
          onToggle={backup.toggleCover}
          onChoose={backup.chooseCover}
          onApply={() => void backup.applyCovers()}
          onDiscard={backup.discardCovers}
        />
        {backup.covers.applied !== null &&
          backup.covers.proposals.length === 0 && (
            <p role="status" className="font-serif">
              {t("proposals.applied", { count: backup.covers.applied })}
            </p>
          )}
      </div>
    </main>
  );
}
