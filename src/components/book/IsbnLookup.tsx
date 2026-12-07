"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import { useIsbnLookup, type LookupDeps } from "@/hooks/useIsbnLookup";
import { CoverThumb } from "./CoverThumb";
import type { LookupResult } from "@/lib/bookLookup";
import { BarcodeScanner } from "./BarcodeScanner";

/**
 * The first step of adding a book: type the ISBN or scan the barcode, and the
 * form below is filled in. When the book has several covers, they are offered
 * to choose from. It does not know the form: it tells the page what it found.
 */
export function IsbnLookup({
  onFound,
  onPickCover,
  deps,
}: {
  /** Called with the book that was found. */
  onFound: (result: LookupResult) => void;
  /** Called with the address of the cover she chose (the first one is used until she does). */
  onPickCover: (url: string) => void;
  /** Replaces the real token and server call (for stories and tests). */
  deps?: LookupDeps;
}) {
  const t = useTranslations("Book.lookup");
  const { state, lookup } = useIsbnLookup(deps);
  const [isbn, setIsbn] = useState("");
  const [scanning, setScanning] = useState(false);
  const [chosen, setChosen] = useState(0);
  const inputId = useId();
  const messageId = useId();
  const name = useId();

  async function search(value: string) {
    const result = await lookup(value);
    if (result) {
      setChosen(0);
      onFound(result);
    }
  }
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void search(isbn);
  };

  const failed =
    state.status !== "idle" &&
    state.status !== "loading" &&
    state.status !== "found";
  const button =
    "min-h-11 rounded-card px-4 font-sans text-sm focus-visible:ring-2 focus-visible:ring-accent";

  return (
    <section
      aria-labelledby={`${inputId}-title`}
      className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4"
    >
      <h2 id={`${inputId}-title`} className="font-serif text-xl font-bold">
        {t("title")}
      </h2>
      <p className="font-sans text-sm text-muted">{t("hint")}</p>
      <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-48 flex-1 flex-col gap-1">
          <label htmlFor={inputId} className="font-sans text-sm text-muted">
            {t("isbnLabel")}
          </label>
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={isbn}
            onChange={(event) => setIsbn(event.target.value)}
            aria-invalid={failed}
            aria-describedby={messageId}
            className="min-h-11 w-full rounded-card border border-border bg-background px-3 font-sans text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger"
          />
        </div>
        <button
          type="submit"
          disabled={state.status === "loading"}
          className={`${button} bg-accent font-medium text-accent-foreground disabled:opacity-60`}
        >
          {t("button")}
        </button>
        <button
          type="button"
          aria-pressed={scanning}
          onClick={() => setScanning((now) => !now)}
          className={`${button} border border-border hover:bg-background`}
        >
          {scanning ? t("closeScan") : t("scan")}
        </button>
      </form>
      {scanning && (
        <BarcodeScanner
          onDetected={(detected) => {
            setScanning(false);
            setIsbn(detected);
            void search(detected);
          }}
        />
      )}
      <p
        id={messageId}
        role={failed ? "alert" : "status"}
        className={`font-sans text-sm ${failed ? "text-danger" : "text-muted"}`}
      >
        {state.status === "loading" && t("loading")}
        {state.status === "found" &&
          `${t("found", { title: state.result.title })}${state.result.covers.length === 0 ? ` ${t("noCoverFound")}` : ""}`}
        {failed &&
          t(
            `errors.${state.status === "invalid_isbn" ? "invalid" : state.status}`,
          )}
      </p>
      {state.status === "found" && state.result.covers.length > 1 && (
        <div
          role="radiogroup"
          aria-label={t("coversLabel")}
          className="flex flex-wrap gap-3"
        >
          {state.result.covers.map((cover, index) => (
            <label
              key={cover.url}
              className="rounded-card border border-border p-1 has-checked:border-accent has-checked:ring-2 has-checked:ring-accent has-focus-visible:ring-2 has-focus-visible:ring-accent"
            >
              <input
                type="radio"
                name={name}
                checked={chosen === index}
                onChange={() => {
                  setChosen(index);
                  onPickCover(cover.url);
                }}
                className="sr-only"
              />
              <CoverThumb url={cover.url} className="h-28 w-20" />
              {/* The label of the choice stays even when the picture cannot be loaded. */}
              <span className="sr-only">
                {t("coverOption", { n: index + 1 })}
              </span>
            </label>
          ))}
        </div>
      )}
    </section>
  );
}
