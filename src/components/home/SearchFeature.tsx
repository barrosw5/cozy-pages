"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { coverTone } from "@/components/library/BookCover";
import { bookStatusSchema, type BookStatus } from "@/lib/books";
import { demoBooks } from "@/lib/demoBooks";
import { filterBooks } from "@/lib/filterBooks";
import { FeatureSection } from "./FeatureSection";

const SAMPLE_BOOKS = demoBooks.slice(0, 9);

/**
 * "Find any book in a moment": a real search box and status filters over nine
 * sample books, using the same search as the app (accents and capitals do not matter).
 */
export function SearchFeature() {
  const t = useTranslations("Home.search");
  const library = useTranslations("Library");
  const [query, setQuery] = useState("");
  const [statuses, setStatuses] = useState<BookStatus[]>([]);
  const results = filterBooks(SAMPLE_BOOKS, { query, statuses, genre: null });

  return (
    <FeatureSection
      id="search"
      eyebrow={t("eyebrow")}
      title={t("title")}
      text={t("text")}
    >
      <div className="flex flex-col gap-4">
        <input
          type="search"
          aria-label={t("label")}
          placeholder={t("placeholder")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-h-11 w-full rounded-card border border-border bg-background px-4 font-serif text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-accent"
        />
        <div className="flex flex-wrap gap-2">
          {bookStatusSchema.options.map((status) => (
            <label
              key={status}
              className="flex min-h-11 items-center rounded-card border border-border px-3 font-sans text-sm hover:border-foreground has-checked:border-accent has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent"
            >
              <input
                type="checkbox"
                checked={statuses.includes(status)}
                onChange={() =>
                  setStatuses((now) =>
                    now.includes(status)
                      ? now.filter((s) => s !== status)
                      : [...now, status],
                  )
                }
                className="sr-only"
              />
              {library(`status.${status}`)}
            </label>
          ))}
        </div>
        <p role="status" className="font-sans text-sm tabular-nums text-muted">
          {results.length === 0
            ? t("none")
            : t("results", { count: results.length })}
        </p>
        <ul className="flex min-h-72 flex-col gap-2">
          {results.map((book) => {
            const tone = coverTone(book);
            return (
              <li key={book.id} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  style={tone.style}
                  className={`h-9 w-2 shrink-0 rounded-spine ${tone.className}`}
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-serif font-bold">
                    {book.title}
                  </span>
                  <span className="truncate font-serif text-sm italic text-muted">
                    {book.authors.join(", ")}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </FeatureSection>
  );
}
