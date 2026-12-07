"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  useCoverCandidates,
  type CoverCandidatesDeps,
} from "@/hooks/useCoverCandidates";

/**
 * A dialog that looks for covers for the book in the form (by its ISBN, or by
 * its title and author) and lets her choose one, or none. Only the cover is
 * taken: nothing else of the form changes. It looks as soon as it opens.
 */
export function CoverFinderDialog({
  book,
  onPick,
  onClose,
  deps,
}: {
  /** What to look for: the ISBN, the title and the first author, whatever the form has. */
  book: { isbn?: string; title?: string; author?: string };
  /** Called with the address of the cover she chose. */
  onPick: (url: string) => void;
  onClose: () => void;
  /** Replaces the real token and server call (for stories and tests). */
  deps?: CoverCandidatesDeps;
}) {
  const t = useTranslations("Book.coverFinder");
  const { state, search } = useCoverCandidates(deps);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void search(book);
    // Once, when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal title={t("title")} onClose={onClose}>
      <p className="font-sans text-sm text-muted">{t("hint")}</p>
      {state.status === "loading" && (
        <p role="status" className="font-serif italic text-muted">
          {t("loading")}
        </p>
      )}
      {(state.status === "none" ||
        state.status === "unavailable" ||
        state.status === "unauthorized" ||
        state.status === "offline") && (
        <p role="alert" className="font-serif">
          {t(`errors.${state.status}`)}
        </p>
      )}
      {state.status === "found" && (
        <ul
          aria-label={t("results")}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3"
        >
          {state.covers.map((cover, index) => (
            <li key={cover.url}>
              <button
                type="button"
                onClick={() => onPick(cover.url)}
                className="flex w-full flex-col gap-2 rounded-card border border-border bg-surface p-2 text-left transition-colors hover:border-foreground focus-visible:ring-2 focus-visible:ring-accent"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- the covers come from other sites */}
                <img
                  src={cover.url}
                  alt=""
                  className="aspect-2/3 w-full rounded-card object-contain"
                />
                <span className="line-clamp-2 font-sans text-xs text-muted">
                  {t("option", { n: index + 1 })} · {cover.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
