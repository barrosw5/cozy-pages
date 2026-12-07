"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type ComponentProps } from "react";
import { IsbnLookup } from "./IsbnLookup";
import { TitleSearch } from "./TitleSearch";

/**
 * The first step of adding a book: find it by its name (the default) or by its
 * ISBN or barcode. A switch picks one of the two; both tell the page what they found.
 */
export function BookFinder({
  onFound,
  onChoose,
  onPickCover,
  onWishlist,
  isbnDeps,
  titleDeps,
}: {
  /** Called with the book an ISBN lookup found. */
  onFound: ComponentProps<typeof IsbnLookup>["onFound"];
  /** Called with the book she chose from the list of a search by name. */
  onChoose: ComponentProps<typeof TitleSearch>["onChoose"];
  onPickCover: ComponentProps<typeof IsbnLookup>["onPickCover"];
  /** Called with a book from the title search that she wants on the wishlist. */
  onWishlist?: ComponentProps<typeof TitleSearch>["onWishlist"];
  isbnDeps?: ComponentProps<typeof IsbnLookup>["deps"];
  titleDeps?: ComponentProps<typeof TitleSearch>["deps"];
}) {
  const t = useTranslations("Book.finder");
  const [way, setWay] = useState<"title" | "isbn">("title");
  const name = useId();

  return (
    <div className="flex flex-col gap-3">
      <div
        role="radiogroup"
        aria-label={t("label")}
        className="inline-flex w-fit rounded-card border border-border bg-surface p-1"
      >
        {(["title", "isbn"] as const).map((option) => (
          <label
            key={option}
            className="flex min-h-11 cursor-pointer items-center rounded-card px-4 font-sans text-sm text-muted transition-colors has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent motion-reduce:transition-none"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={way === option}
              onChange={() => setWay(option)}
              className="sr-only"
            />
            {t(option)}
          </label>
        ))}
      </div>
      {way === "title" ? (
        <TitleSearch
          onChoose={onChoose}
          onWishlist={onWishlist}
          deps={titleDeps}
        />
      ) : (
        <IsbnLookup
          onFound={onFound}
          onPickCover={onPickCover}
          deps={isbnDeps}
        />
      )}
    </div>
  );
}
