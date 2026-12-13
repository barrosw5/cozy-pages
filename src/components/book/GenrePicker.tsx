"use client";

import { useTranslations } from "next-intl";
import { NewGenreField } from "@/components/shared/NewGenreField";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { Dropdown } from "@/components/ui/Dropdown";
import { useGenres } from "@/hooks/useGenres";
import { useNewGenre } from "@/hooks/useNewGenre";
import { BOOK_LIMITS } from "@/lib/books";

/**
 * The types of a book, chosen from her list (a dropdown where several can be ticked) instead of
 * typed, so the same type is never written two ways. Her list is the app's, with her own names,
 * without the ones she hid, and with the ones she made. A new type can be made right here, in
 * place (never in a second sheet). The value is the ids joined by commas, like the other fields
 * of the form.
 */
export function GenrePicker({
  value,
  invalid,
  onChange,
}: {
  /** The chosen types, as ids joined by commas (empty for none). */
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("Book.genrePicker");
  const { catalog, choices, nameOf, actions } = useGenres();
  const chosen = value
    .split(",")
    .map((genre) => genre.trim())
    .filter(Boolean);
  const toggle = (genre: string) => {
    const next = chosen.includes(genre)
      ? chosen.filter((g) => g !== genre)
      : [...chosen, genre];
    onChange(next.join(","));
  };
  const added = useNewGenre(catalog, actions?.create, (id) =>
    onChange([...chosen, id].join(",")),
  );
  // A type the book has that is no longer offered (she hid it) stays, so it can be unticked.
  const offered = [
    ...choices.map((option) => ({ value: option.id, label: option.name })),
    ...chosen
      .filter((genre) => !choices.some((option) => option.id === genre))
      .flatMap((genre) => {
        const label = nameOf(genre);
        return label === null ? [] : [{ value: genre, label }];
      }),
  ];
  const names = chosen.map(nameOf).filter((name) => name !== null);

  // Two pieces for the form's grid: the choice in its cell, and the new type on a whole row under it.
  return (
    <>
      <div className="flex flex-col gap-1" data-field="genres">
        <p className="font-sans text-sm text-foreground">{t("genres")}</p>
        <Dropdown
          variant="field"
          placeholder={t("genresNone")}
          label={t("genres")}
          summary={
            names.length === 0
              ? ""
              : names.length <= 2
                ? names.join(", ")
                : t("genresPicked", { count: names.length })
          }
          multiple
          options={offered.map((option) => ({
            ...option,
            selected: chosen.includes(option.value),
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
      {actions && (
        <div className="col-span-full flex flex-col">
          {added.open ? (
            <NewGenreField
              name={added.name}
              error={added.error}
              onChange={added.change}
              onSave={added.save}
              onCancel={added.cancel}
            />
          ) : (
            <button
              type="button"
              onClick={added.start}
              className={`${buttonStyles.quiet} self-start px-2`}
            >
              {t("newGenre")}
            </button>
          )}
        </div>
      )}
    </>
  );
}
