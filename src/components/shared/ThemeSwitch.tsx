"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { useTheme } from "@/hooks/useTheme";
import { themeSchema, type Theme } from "@/lib/theme";

/** Three choices for the colour theme: follow the system, light or dark. */
export function ThemeSwitch() {
  const t = useTranslations("Theme");
  const { theme, setTheme } = useTheme();
  const labelId = useId();
  const name = useId();

  return (
    <div className="flex flex-col items-center gap-2 p-6">
      <p id={labelId} className="text-sm text-muted">
        {t("label")}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="inline-flex gap-1 rounded-lg border border-border p-1"
      >
        {themeSchema.options.map((option: Theme) => (
          <label
            key={option}
            className="cursor-pointer rounded-md px-3 py-2 has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={theme === option}
              onChange={() => setTheme(option)}
              className="sr-only"
            />
            {t(option)}
          </label>
        ))}
      </div>
    </div>
  );
}
