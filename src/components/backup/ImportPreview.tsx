import { useTranslations } from "next-intl";
import type {
  ImportColumns,
  ImportField,
  ImportIssue,
  ImportPlan,
  PlannedRow,
} from "@/lib/csvImport";
import { MAX_ISSUE_ROWS, rowsWithIssues } from "@/lib/importIssues";
import { ColumnMapping } from "./ColumnMapping";

/**
 * What an import or a restore would do, before anything is saved: how many
 * rows are ready, repeated or wrong, which cells will be left out and why, and
 * (for a sheet) which column holds what. It only shows and sends events.
 */
export function ImportPreview({
  kind,
  fileName,
  plan,
  headers,
  columns,
  skipped,
  includeDuplicates,
  saving = false,
  onColumn,
  onIncludeDuplicates,
  onConfirm,
  onCancel,
}: {
  kind: "csv" | "backup";
  fileName: string;
  plan: ImportPlan;
  /** The first row of the sheet (a backup has none). */
  headers: string[];
  columns: ImportColumns;
  /** The places of the books of a backup that were not valid. */
  skipped: number[];
  includeDuplicates: boolean;
  saving?: boolean;
  onColumn: (field: ImportField, column: number | null) => void;
  onIncludeDuplicates: (include: boolean) => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const t = useTranslations("Backup");
  const { counts } = plan;
  const toAdd = counts.ready + (includeDuplicates ? counts.duplicates : 0);
  const withIssues = rowsWithIssues(plan);

  const issueText = (issue: ImportIssue): string => {
    const field = t(`field.${issue.field}`);
    if (issue.code === "missing") return t("issue.missing", { field });
    if (issue.field === "title") return t("issue.invalidTitle");
    return t(`issue.${issue.code}`, { field, value: issue.value });
  };
  const duplicateText = (row: PlannedRow): string | null =>
    row.duplicate?.kind === "library"
      ? t("issue.duplicateLibrary", { title: row.duplicate.title })
      : row.duplicate?.kind === "file"
        ? t("issue.duplicateFile", { line: row.duplicate.line })
        : null;

  const stat = (label: string, value: number) => (
    <div className="flex flex-col rounded-card border border-border bg-surface p-3">
      <dt className="font-sans text-xs text-muted">{label}</dt>
      <dd className="font-serif text-2xl font-bold">{value}</dd>
    </div>
  );

  return (
    <section
      aria-labelledby="preview-title"
      className="flex flex-col gap-4 rounded-card border border-border p-4"
    >
      <div>
        <h3 id="preview-title" className="font-serif text-xl font-bold">
          {t("previewTitle", { fileName })}
        </h3>
        <p className="font-sans text-sm text-muted">
          {kind === "csv" ? t("previewCsv") : t("previewBackup")}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stat(t("counts.read"), counts.read)}
        {stat(t("counts.ready"), counts.ready)}
        {stat(t("counts.duplicates"), counts.duplicates)}
        {stat(t("counts.errors"), counts.errors)}
      </dl>

      {skipped.length > 0 && (
        <p role="status" className="font-serif text-sm">
          {t("skipped", { count: skipped.length, places: skipped.join(", ") })}
        </p>
      )}

      {kind === "csv" && (
        <ColumnMapping
          headers={headers}
          columns={columns}
          onChange={onColumn}
        />
      )}

      {withIssues.length > 0 && (
        <div className="flex flex-col gap-2">
          <h4 className="font-sans text-sm font-medium">{t("issuesTitle")}</h4>
          <ul className="flex flex-col gap-1 font-serif text-sm">
            {withIssues.slice(0, MAX_ISSUE_ROWS).map((row) => (
              <li key={row.line}>
                <span className="font-sans font-medium">
                  {t("row", { line: row.line })}
                </span>
                {": "}
                {[
                  ...row.errors.map(issueText),
                  ...row.warnings.map(issueText),
                  duplicateText(row),
                ]
                  .filter(Boolean)
                  .join(" ")}
              </li>
            ))}
          </ul>
          {withIssues.length > MAX_ISSUE_ROWS && (
            <p className="font-sans text-sm text-muted">
              {t("moreIssues", { count: withIssues.length - MAX_ISSUE_ROWS })}
            </p>
          )}
        </div>
      )}

      {counts.duplicates > 0 && (
        <label className="flex min-h-11 items-center gap-3 font-sans text-sm">
          <input
            type="checkbox"
            checked={includeDuplicates}
            onChange={(event) => onIncludeDuplicates(event.target.checked)}
            className="size-5 accent-accent"
          />
          {t("includeDuplicates")}
        </label>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={toAdd === 0 || saving}
          onClick={onConfirm}
          className="min-h-11 rounded-card bg-accent px-4 font-sans text-sm font-medium text-accent-foreground focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? t("adding") : t("add", { count: toAdd })}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-card px-4 font-sans text-sm text-muted underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("cancel")}
        </button>
      </div>
    </section>
  );
}
