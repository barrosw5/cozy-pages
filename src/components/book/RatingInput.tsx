"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";

/**
 * Her rating as five stars she can choose. It is a radio group (the arrow keys
 * move between the stars), each star read out as "Rated 3 out of 5", and a
 * button takes the rating away.
 */
export function RatingInput({
  value,
  label,
  onChange,
}: {
  /** The rating, 1 to 5, or `""` for none. */
  value: string;
  label: string;
  onChange: (rating: string) => void;
}) {
  const t = useTranslations("Library");
  const book = useTranslations("Book");
  const name = useId();
  const rating = Number(value) || 0;

  return (
    <div className="flex flex-wrap items-center gap-1">
      <div role="radiogroup" aria-label={label} className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <label
            key={star}
            className={`flex size-11 items-center justify-center rounded-card text-3xl leading-none transition-colors duration-(--duration-open) has-focus-visible:ring-2 has-focus-visible:ring-accent motion-reduce:transition-none ${
              star <= rating
                ? "text-accent"
                : "text-muted hover:text-foreground"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={star}
              checked={rating === star}
              onChange={() => onChange(String(star))}
              className="sr-only"
            />
            <span aria-hidden="true">{star <= rating ? "★" : "☆"}</span>
            <span className="sr-only">
              {t("ratingValue", { rating: star })}
            </span>
          </label>
        ))}
      </div>
      {rating > 0 && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="min-h-11 rounded-card px-3 font-sans text-sm text-muted underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
        >
          {book("rating.clear")}
        </button>
      )}
    </div>
  );
}
