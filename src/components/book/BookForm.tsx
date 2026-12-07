"use client";

import { useTranslations } from "next-intl";
import { useId, type ReactNode } from "react";
import { CoverField } from "./CoverField";
import { useBookForm, type BookFormState } from "@/hooks/useBookForm";
import type { BookFormField, BookFormValues } from "@/lib/bookForm";
import { bookStatusSchema, type BookPatch } from "@/lib/books";

const control =
  "min-h-11 w-full rounded-card border border-border bg-background px-3 font-sans text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger";

/** One field: its label, the control and, when it is wrong, the reason. */
function Field({
  field,
  label,
  hint,
  error,
  children,
}: {
  field: BookFormField;
  label: string;
  hint?: string;
  error: string | undefined;
  children: (props: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className="flex flex-col gap-1" data-field={field}>
      <label htmlFor={id} className="font-sans text-sm text-muted">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error !== undefined,
        "aria-describedby": error || hint ? messageId : undefined,
      })}
      {(error || hint) && (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          className={`font-sans text-sm ${error ? "text-danger" : "text-muted"}`}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

/**
 * The fields of the book form, for a form whose state lives in the page (the page that adds a
 * book fills it from a lookup). The form of a book, to add a new one or to edit all the fields of one. It
 * checks the fields when she saves and says which ones are wrong. It only
 * shows fields and sends the checked data; the rules are in `lib/bookForm`.
 */
export function BookFields({
  form,
  submitLabel,
  onCancel,
}: {
  form: BookFormState;
  submitLabel: string;
  onCancel: () => void;
}) {
  const t = useTranslations("Book");
  const library = useTranslations("Library");
  const error = (field: BookFormField) =>
    form.errors[field] ? t(`errors.${field}`) : undefined;
  const text = (field: BookFormField, label: string, hint?: string) => (
    <Field field={field} label={label} hint={hint} error={error(field)}>
      {(props) => (
        <input
          {...props}
          type="text"
          value={form.values[field]}
          onChange={(event) => form.change(field, event.target.value)}
          className={control}
        />
      )}
    </Field>
  );
  const area = (field: BookFormField, label: string) => (
    <Field field={field} label={label} error={error(field)}>
      {(props) => (
        <textarea
          {...props}
          rows={4}
          value={form.values[field]}
          onChange={(event) => form.change(field, event.target.value)}
          className={`${control} py-2`}
        />
      )}
    </Field>
  );

  return (
    <form
      onSubmit={form.submit}
      noValidate
      className="flex flex-col gap-4"
      aria-label={t("formLabel")}
    >
      {text("title", t("fields.title"))}
      {text("authors", t("fields.authors"), t("hints.list"))}
      <Field field="status" label={t("fields.status")} error={error("status")}>
        {(props) => (
          <select
            {...props}
            value={form.values.status}
            onChange={(event) => form.change("status", event.target.value)}
            className={control}
          >
            {bookStatusSchema.options.map((status) => (
              <option key={status} value={status}>
                {library(`status.${status}`)}
              </option>
            ))}
          </select>
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        {text("year", t("fields.year"))}
        {text("pages", t("fields.pages"))}
        {text("isbn", t("fields.isbn"))}
        {text("publisher", t("fields.publisher"))}
      </div>
      {text("genres", t("fields.genres"), t("hints.list"))}
      <Field field="rating" label={t("fields.rating")} error={error("rating")}>
        {(props) => (
          <select
            {...props}
            value={form.values.rating}
            onChange={(event) => form.change("rating", event.target.value)}
            className={control}
          >
            <option value="">{t("noRating")}</option>
            {[1, 2, 3, 4, 5].map((stars) => (
              <option key={stars} value={stars}>
                {library("ratingValue", { rating: stars })}
              </option>
            ))}
          </select>
        )}
      </Field>
      {area("synopsis", t("fields.synopsis"))}
      {area("notes", t("fields.notes"))}
      <CoverField
        url={form.values.coverUrl}
        image={form.values.coverImage}
        urlInvalid={form.errors.coverUrl === true}
        onUrl={(url) => form.change("coverUrl", url)}
        onImage={(image) => form.change("coverImage", image)}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          className="min-h-11 rounded-card bg-accent px-4 font-sans text-sm font-medium text-accent-foreground focus-visible:ring-2 focus-visible:ring-accent"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-card border border-border px-4 font-sans text-sm hover:bg-surface focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("cancel")}
        </button>
      </div>
    </form>
  );
}

/**
 * The form of a book with its own state: it starts from `initial`, and sends
 * the checked data to `onSave`.
 */
export function BookForm({
  initial,
  submitLabel,
  onSave,
  onCancel,
}: {
  initial: BookFormValues;
  submitLabel: string;
  onSave: (value: BookPatch) => void;
  onCancel: () => void;
}) {
  const form = useBookForm(initial, onSave);
  return (
    <BookFields form={form} submitLabel={submitLabel} onCancel={onCancel} />
  );
}
