import { useTranslations } from "next-intl";
import { useId } from "react";

/** The button that chooses a file to import (a CSV sheet or a JSON backup). */
export function ImportPicker({
  onFile,
  disabled = false,
}: {
  onFile: (file: File) => void;
  disabled?: boolean;
}) {
  const t = useTranslations("Backup");
  const id = useId();

  return (
    <div>
      <input
        id={id}
        type="file"
        accept=".csv,.json,text/csv,application/json,text/plain"
        disabled={disabled}
        className="peer sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          // The same file can be chosen again after a change.
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
      <label
        htmlFor={id}
        className="inline-flex min-h-11 cursor-pointer items-center rounded-card bg-accent px-4 font-sans text-sm font-medium text-accent-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
      >
        {t("chooseFile")}
      </label>
    </div>
  );
}
