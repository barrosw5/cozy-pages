"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { buttonStyles } from "@/components/ui/buttonStyles";
import type { NewGenreError } from "@/hooks/useNewGenre";

/**
 * The field to name a type (a new one, or one being renamed), with Save and Cancel. Enter saves
 * and Escape cancels. It shows the field only; the checks are in `useNewGenre` and `useGenresPage`.
 */
export function NewGenreField({
  name,
  error,
  onChange,
  onSave,
  onCancel,
  label,
  saveLabel,
}: {
  name: string;
  error: NewGenreError | null;
  onChange: (name: string) => void;
  onSave: () => void;
  onCancel: () => void;
  /** The field's label ("Name of the new type" when left out). */
  label?: string;
  /** The save button's text ("Create" when left out). */
  saveLabel?: string;
}) {
  const t = useTranslations("GenresPage");
  const id = useId();

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-sans text-sm text-foreground">
        {label ?? t("newName")}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          id={id}
          type="text"
          // Opened on purpose by a button: the field is where she types next.
          autoFocus
          value={name}
          aria-invalid={error !== null}
          aria-describedby={error ? `${id}-error` : undefined}
          maxLength={60}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              // Inside the book's form, Enter must not save the book.
              event.preventDefault();
              onSave();
            } else if (event.key === "Escape") {
              // The sheet around it must stay open.
              event.preventDefault();
              event.stopPropagation();
              onCancel();
            }
          }}
          className="min-h-11 min-w-0 flex-1 rounded-card border border-border bg-surface px-3 font-sans text-base text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger"
        />
        <button type="button" onClick={onSave} className={buttonStyles.primary}>
          {saveLabel ?? t("create")}
        </button>
        <button type="button" onClick={onCancel} className={buttonStyles.quiet}>
          {t("cancel")}
        </button>
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="font-sans text-sm text-danger"
        >
          {t(`errors.${error}`)}
        </p>
      )}
    </div>
  );
}
