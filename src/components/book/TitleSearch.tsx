"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import { useTitleSearch, type TitleSearchDeps } from "@/hooks/useTitleSearch";
import type { LookupResult } from "@/lib/bookLookup";

/** What happened when a result was added straight to the wishlist. */
export type WishlistOutcome = "added" | "duplicate";

/**
 * Adding a book by its name: type the title (and the author, if you like),
 * choose the right book from the list, and the form is filled in. Each result
 * can also go straight to the wishlist, for a book she does not have. It does not
 * know the form: it tells the page what she chose.
 */
export function TitleSearch({
  onChoose,
  onWishlist,
  deps,
}: {
  /** Called with the book she chose, to fill in the form. */
  onChoose: (result: LookupResult) => void;
  /** Called with the book she wants on the wishlist. Leave out to hide the button. */
  onWishlist?: (result: LookupResult) => WishlistOutcome;
  /** Replaces the real token and server call (for stories and tests). */
  deps?: TitleSearchDeps;
}) {
  const t = useTranslations("Book.titleSearch");
  const { state, search } = useTitleSearch(deps);
  const [text, setText] = useState("");
  const [wishlisted, setWishlisted] = useState<string | null>(null);
  const inputId = useId();
  const messageId = useId();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setWishlisted(null);
    void search(text);
  };
  const failed =
    state.status !== "idle" &&
    state.status !== "loading" &&
    state.status !== "found";
  const button =
    "min-h-11 rounded-card px-3 font-sans text-sm focus-visible:ring-2 focus-visible:ring-accent";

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
            {t("label")}
          </label>
          <input
            id={inputId}
            type="search"
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-invalid={failed}
            aria-describedby={messageId}
            className="min-h-11 w-full rounded-card border border-border bg-background px-3 font-serif text-base text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger"
          />
        </div>
        <button
          type="submit"
          disabled={state.status === "loading"}
          className={`${button} bg-accent px-4 font-medium text-accent-foreground disabled:opacity-60`}
        >
          {t("button")}
        </button>
      </form>
      <p
        id={messageId}
        role={failed ? "alert" : "status"}
        className={`font-sans text-sm ${failed ? "text-danger" : "text-muted"}`}
      >
        {state.status === "loading" && t("loading")}
        {state.status === "found" && state.results.length === 0 && t("none")}
        {failed && t(`errors.${state.status}`)}
        {wishlisted}
      </p>
      {state.status === "found" && state.results.length > 0 && (
        <ul aria-label={t("results")} className="flex flex-col gap-2">
          {state.results.map((result, index) => (
            <li
              key={`${result.isbn}-${result.title}-${index}`}
              className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-background p-2"
            >
              {result.covers[0] ? (
                // eslint-disable-next-line @next/next/no-img-element -- the covers come from other sites
                <img
                  src={result.covers[0].url}
                  alt=""
                  className="h-16 w-11 shrink-0 rounded-card object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="h-16 w-11 shrink-0 rounded-card bg-surface"
                />
              )}
              <div className="min-w-40 flex-1">
                <p className="font-serif font-bold leading-tight">
                  {result.title}
                </p>
                <p className="font-serif text-sm italic text-muted">
                  {[result.authors.join(", "), result.publishedYear]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label={t("chooseNamed", { title: result.title })}
                  onClick={() => onChoose(result)}
                  className={`${button} bg-accent font-medium text-accent-foreground`}
                >
                  {t("choose")}
                </button>
                {onWishlist && (
                  <button
                    type="button"
                    aria-label={t("wishlistNamed", { title: result.title })}
                    onClick={() =>
                      setWishlisted(
                        t(
                          onWishlist(result) === "added"
                            ? "wishlisted"
                            : "alreadyHave",
                          { title: result.title },
                        ),
                      )
                    }
                    className={`${button} border border-border hover:bg-surface`}
                  >
                    {t("wishlist")}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
