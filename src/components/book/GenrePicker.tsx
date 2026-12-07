"use client";

import { useTranslations } from "next-intl";
import { Dropdown } from "@/components/ui/Dropdown";
import { BOOK_LIMITS } from "@/lib/books";
import { GENRES } from "@/lib/genres";

/**
 * The genres of a book, chosen from the fixed list (a dropdown where several can
 * be ticked) instead of typed, so the same genre is never written two ways. The
 * value is the keys joined by commas, like the other fields of the form.
 */
export function GenrePicker({
  value,
  invalid,
  onChange,
}: {
  /** The chosen genres, as keys joined by commas (empty for none). */
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("Book.genrePicker");
  const names = useTranslations("Genres");
  const chosen = value
    .split(",")
    .map((genre) => genre.trim())
    .filter(Boolean);
  const nameOf = (genre: string) =>
    (GENRES as readonly string[]).includes(genre)
      ? names(genre as (typeof GENRES)[number])
      : genre;

  const toggle = (genre: string) => {
    const next = chosen.includes(genre)
      ? chosen.filter((g) => g !== genre)
      : [...chosen, genre];
    onChange(next.join(","));
  };

  return (
    <div className="flex flex-col gap-1" data-field="genres">
      <p className="font-sans text-sm text-foreground">{t("genres")}</p>
      <Dropdown
        variant="field"
        placeholder={t("genresNone")}
        label={t("genres")}
        summary={
          chosen.length === 0
            ? ""
            : chosen.length <= 2
              ? chosen.map(nameOf).join(", ")
              : t("genresPicked", { count: chosen.length })
        }
        multiple
        options={GENRES.map((genre) => ({
          value: genre,
          label: names(genre),
          selected: chosen.includes(genre),
        }))}
        onChoose={toggle}
      />
      <p
        role={invalid ? "alert" : undefined}
        className={`font-sans text-sm ${invalid ? "text-danger" : "text-muted"}`}
      >
        {t("genresHint", { max: BOOK_LIMITS.genres })}
      </p>
    </div>
  );
}
