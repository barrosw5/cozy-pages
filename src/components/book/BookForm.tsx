"use client";

import { useTranslations } from "next-intl";
import { useId, type ReactNode } from "react";
import { StatusChips } from "@/components/shared/StatusChips";
import { BookPreview } from "./BookPreview";
import { CoverField } from "./CoverField";
import { GenrePicker } from "./GenrePicker";
import { DateField } from "./DateField";
import { RatingInput } from "./RatingInput";
import { SeriesPicker, type SeriesTools } from "./SeriesPicker";
import { useBookForm, type BookFormState } from "@/hooks/useBookForm";
import type { BookFormField, BookFormValues } from "@/lib/bookForm";
import { bookStatusSchema, type BookPatch } from "@/lib/books";

/** No series to choose from (a form that does not know them). */
const NO_SERIES: SeriesTools = { series: [], books: [], onCreate: () => null };

const control =
  "min-h-11 w-full rounded-card border border-border bg-surface px-3 font-sans text-base text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger";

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
      <label htmlFor={id} className="font-sans text-sm text-foreground">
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

/** A titled part of the form, set off from the next by a hairline. */
function Group({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-4 border-t border-border pt-6 first:border-t-0 first:pt-0"
    >
      <h2 id={id} className="font-serif text-2xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * The book form, to add a new book or to edit all the fields of one, for a form
 * whose state lives in the page (the page that adds a book fills it from a lookup).
 * It has the book itself on the side (cover and spine, changing as she types), the
 * fields in two groups, and Save and Cancel always within reach at the bottom.
 * It checks the fields when she saves and says which ones are wrong. It only shows
 * fields and sends the checked data; the rules are in `lib/bookForm`.
 */
export function BookFields({
  form,
  submitLabel,
  onCancel,
  seriesTools = NO_SERIES,
  bookId,
}: {
  form: BookFormState;
  submitLabel: string;
  onCancel: () => void;
  /** Her series and how to make one. Without it the series choice only offers "none". */
  seriesTools?: SeriesTools;
  /** The book being edited, if it exists already. */
  bookId?: string;
}) {
  const t = useTranslations("Book");
  const statusName = useId();
  const error = (field: BookFormField) =>
    form.errors[field] ? t(`errors.${field}`) : undefined;
  const text = (
    field: BookFormField,
    label: string,
    options: { hint?: string; inputMode?: "numeric" | "url" } = {},
  ) => (
    <Field field={field} label={label} hint={options.hint} error={error(field)}>
      {(props) => (
        <input
          {...props}
          type="text"
          inputMode={options.inputMode}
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
      className="flex flex-col gap-8"
      aria-label={t("formLabel")}
    >
      <div className="grid gap-8 lg:grid-cols-3 lg:gap-12">
        <div className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
          <BookPreview values={form.values} />
          <CoverField
            url={form.values.coverUrl}
            image={form.values.coverImage}
            urlInvalid={form.errors.coverUrl === true}
            onUrl={(url) => form.change("coverUrl", url)}
            onImage={(image) => form.change("coverImage", image)}
          />
        </div>
        <div className="flex flex-col gap-8 lg:col-span-2">
          <Group title={t("sections.book")}>
            {text("title", t("fields.title"))}
            {text("authors", t("fields.authors"), { hint: t("hints.list") })}
            <div className="grid grid-cols-2 gap-4">
              {text("year", t("fields.year"), { inputMode: "numeric" })}
              {text("pages", t("fields.pages"), { inputMode: "numeric" })}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {text("publisher", t("fields.publisher"))}
              {text("isbn", t("fields.isbn"), { inputMode: "numeric" })}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <SeriesPicker
                  tools={seriesTools}
                  value={form.values.seriesId}
                  bookId={bookId}
                  onChange={(seriesId) => form.change("seriesId", seriesId)}
                  onVolumeSuggestion={(volume) => {
                    // Only when she has not written a number yet: what she typed stays.
                    if (form.values.volume.trim() === "")
                      form.change("volume", String(volume));
                  }}
                />
              </div>
              {text("volume", t("fields.volume"), { inputMode: "numeric" })}
            </div>
            <GenrePicker
              value={form.values.genres}
              invalid={form.errors.genres === true}
              onChange={(genres) => form.change("genres", genres)}
            />
          </Group>
          <Group title={t("sections.shelf")}>
            <div className="flex flex-col gap-2">
              <p className="font-sans text-sm text-muted">
                {t("fields.status")}
              </p>
              <StatusChips
                name={statusName}
                label={t("fields.status")}
                value={bookStatusSchema
                  .catch("owned")
                  .parse(form.values.status)}
                onChange={(status) => form.change("status", status)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-sans text-sm text-muted">
                {t("fields.rating")}
              </p>
              <RatingInput
                label={t("fields.rating")}
                value={form.values.rating}
                onChange={(rating) => form.change("rating", rating)}
              />
              {error("rating") && (
                <p role="alert" className="font-sans text-sm text-danger">
                  {error("rating")}
                </p>
              )}
            </div>
            {area("synopsis", t("fields.synopsis"))}
            {area("notes", t("fields.notes"))}
          </Group>
          <Group title={t("sections.reading")}>
            <div className="grid gap-4 lg:grid-cols-2">
              <DateField
                label={t("fields.startedAt")}
                value={form.values.startedAt}
                error={error("startedAt")}
                onChange={(value) => form.change("startedAt", value)}
              />
              <DateField
                label={t("fields.finishedAt")}
                value={form.values.finishedAt}
                error={error("finishedAt")}
                onChange={(value) => form.change("finishedAt", value)}
              />
            </div>
            <div className="sm:max-w-48">
              {text("currentPage", t("fields.currentPage"), {
                inputMode: "numeric",
              })}
            </div>
            {area("review", t("fields.review"))}
          </Group>
        </div>
      </div>
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-border bg-background px-4 py-3 md:-mx-8 md:px-8">
        <button
          type="submit"
          className="min-h-11 rounded-card bg-accent px-6 font-sans text-base font-medium text-accent-foreground transition-colors duration-(--duration-open) hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-card border border-border px-5 font-sans text-base transition-colors duration-(--duration-open) hover:border-foreground focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
        >
          {t("cancel")}
        </button>
        {Object.keys(form.errors).length > 0 && (
          <p role="status" className="font-sans text-sm text-danger">
            {t("errorsSummary")}
          </p>
        )}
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
  seriesTools,
  bookId,
}: {
  initial: BookFormValues;
  submitLabel: string;
  onSave: (value: BookPatch) => void;
  onCancel: () => void;
  seriesTools?: SeriesTools;
  bookId?: string;
}) {
  const form = useBookForm(initial, onSave);
  return (
    <BookFields
      form={form}
      submitLabel={submitLabel}
      onCancel={onCancel}
      seriesTools={seriesTools}
      bookId={bookId}
    />
  );
}
