import { useTranslations } from "next-intl";
import {
  IMPORT_FIELDS,
  type ImportColumns,
  type ImportField,
} from "@/lib/csvImport";

/**
 * Lets her say which column of the sheet holds each field. The ones found from
 * the headers are already chosen; she only fixes what was missed.
 */
export function ColumnMapping({
  headers,
  columns,
  onChange,
}: {
  headers: string[];
  columns: ImportColumns;
  /** Called with a field and the index of its column (`null`: none). */
  onChange: (field: ImportField, column: number | null) => void;
}) {
  const t = useTranslations("Backup");

  return (
    <details className="rounded-card border border-border bg-surface p-4">
      <summary className="min-h-11 cursor-pointer font-sans text-sm font-medium leading-[2.75rem]">
        {t("columnsTitle")}
      </summary>
      <p className="pb-3 font-serif text-sm text-muted">{t("columnsHelp")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {IMPORT_FIELDS.map((field) => (
          <label key={field} className="flex flex-col gap-1 font-sans text-sm">
            {t("column", { field: t(`field.${field}`) })}
            <select
              value={columns[field] ?? ""}
              onChange={(event) =>
                onChange(
                  field,
                  event.target.value === "" ? null : Number(event.target.value),
                )
              }
              className="min-h-11 rounded-card border border-border bg-background px-3 font-serif text-base text-foreground focus-visible:ring-2 focus-visible:ring-accent"
            >
              <option value="">{t("columnNone")}</option>
              {headers.map((header, index) => (
                <option key={index} value={index}>
                  {header.trim() || `#${index + 1}`}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </details>
  );
}
