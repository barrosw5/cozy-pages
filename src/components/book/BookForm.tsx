"use client";

import { useTranslations } from "next-intl";
import { useId, type ReactNode } from "react";
import { Dropdown } from "@/components/ui/Dropdown";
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

/**
 * The book form, to add a new book or to edit all the fields of one, for a form
 * whose state lives in the page (the page that adds a book fills it from a lookup).
 * It has only what she keeps of a book (title, author, collection and number, type, publisher,
 * pages, rating, status, notes, and the dates of a book she has read), the cover tucked away, and Save and
 * Cancel always within reach at the bottom.
 * It checks the fields when she saves and says which ones are wrong. It only shows
 * fields and sends the checked data; the rules are in `lib/bookForm`.
 */
export function BookFields({
  form,
  submitLabel,
  onCancel,
  seriesTools = NO_SERIES,
  bookId,
  before,
  after,
  trailing,
}: {
  form: BookFormState;
  submitLabel: string;
  onCancel: () => void;
  /** Shown at the top of the scrolling body (for example, finding the book to add). */
  before?: ReactNode;
  /** Shown at the end of the scrolling body (for example, the earlier readings). */
  after?: ReactNode;
  /** At the right end of the pinned buttons (for example, "Delete book"). */
  trailing?: ReactNode;
  /** Her series and how to make one. Without it the series choice only offers "none". */
  seriesTools?: SeriesTools;
  /** The book being edited, if it exists already. */
  bookId?: string;
}) {
  const t = useTranslations("Book");
  const formId = useId();
  const statusNames = useTranslations("Library");
  const status = bookStatusSchema.catch("owned").parse(form.values.status);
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
    // Fills its sheet (or page): the body scrolls and the buttons stay pinned under it. What comes `before`
    // has forms of its own (finding the book), so it sits beside the book's form, never inside it.
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pb-5 pt-1 md:px-6">
        {before}
        <form
          id={formId}
          onSubmit={form.submit}
          noValidate
          className="flex flex-col gap-6"
          aria-label={t("formLabel")}
        >
          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {text("title", t("fields.title"))}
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
            {text("authors", t("fields.authors"), { hint: t("hints.list") })}
            {/* Dense: the number fills the cell beside the type, and a new type gets the row under both. */}
            <div className="grid grid-flow-row-dense grid-cols-2 gap-x-4 gap-y-1">
              <GenrePicker
                value={form.values.genres}
                invalid={form.errors.genres === true}
                onChange={(genres) => form.change("genres", genres)}
              />
              {text("volume", t("fields.volume"), { inputMode: "numeric" })}
            </div>
            {text("publisher", t("fields.publisher"))}
            {text("pages", t("fields.pages"), { inputMode: "numeric" })}
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-sans text-sm text-foreground">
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
          <div className="flex flex-col gap-1 sm:max-w-xs">
            <p className="font-sans text-sm text-foreground">
              {t("fields.status")}
            </p>
            <Dropdown
              variant="field"
              label={t("fields.status")}
              summary={statusNames(`status.${status}`)}
              options={bookStatusSchema.options.map((option) => ({
                value: option,
                label: statusNames(`status.${option}`),
                selected: option === status,
              }))}
              onChoose={(value) => form.change("status", value)}
            />
          </div>
          {/* The dates only make sense for a book she has read. */}
          {status === "read" && (
            <div className="grid gap-4 sm:grid-cols-2">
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
          )}
          {area("notes", t("fields.notes"))}
          <details
            className="group rounded-card border border-border bg-surface px-3 py-2"
            // A cover that is already there keeps the section open.
            open={form.values.coverUrl !== "" || form.values.coverImage !== ""}
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-sans text-sm [&::-webkit-details-marker]:hidden">
              {t("fields.cover")}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4 shrink-0 text-muted transition-transform duration-(--duration-open) ease-open group-open:rotate-180 motion-reduce:transition-none"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="pb-2 pt-3">
              <CoverField
                url={form.values.coverUrl}
                image={form.values.coverImage}
                urlInvalid={form.errors.coverUrl === true}
                onUrl={(url) => form.change("coverUrl", url)}
                onImage={(image) => form.change("coverImage", image)}
                find={{
                  isbn: form.values.isbn,
                  title: form.values.title,
                  author: form.values.authors.split(",")[0]?.trim() ?? "",
                }}
              />
            </div>
          </details>
        </form>
        {after}
      </div>
      <div className="sticky bottom-0 z-10 flex shrink-0 flex-wrap items-center gap-3 border-t border-border bg-background px-5 py-3 md:px-6">
        <button
          type="submit"
          form={formId}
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
        {trailing && <div className="ml-auto">{trailing}</div>}
      </div>
    </div>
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
  after,
  trailing,
}: {
  initial: BookFormValues;
  submitLabel: string;
  onSave: (value: BookPatch) => void;
  onCancel: () => void;
  seriesTools?: SeriesTools;
  bookId?: string;
  after?: ReactNode;
  trailing?: ReactNode;
}) {
  const form = useBookForm(initial, onSave);
  return (
    <BookFields
      form={form}
      submitLabel={submitLabel}
      onCancel={onCancel}
      seriesTools={seriesTools}
      bookId={bookId}
      after={after}
      trailing={trailing}
    />
  );
}
