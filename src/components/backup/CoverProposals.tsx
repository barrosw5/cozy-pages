"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { CoverFinderDialog } from "@/components/book/CoverFinderDialog";
import { buttonStyles } from "@/components/ui/buttonStyles";
import type { CoverCandidatesDeps } from "@/hooks/useCoverCandidates";
import type { CoverJob, CoverProposal } from "@/hooks/useCoverProposals";

/**
 * The covers that were found, for her to check before anything is saved: each with
 * the book it is for. The ones that are surely the book start chosen; the ones that only
 * look like it ("Maias" for "Os Maias") start unchosen and are marked, so she can look.
 * For any book she can open the other covers that exist and choose one by hand, and the
 * books the search found nothing for are listed with the same button. It only shows and
 * sends events.
 */
export function CoverProposals({
  proposals,
  unmatched,
  selected,
  onToggle,
  onChoose,
  onApply,
  onDiscard,
  finderDeps,
}: {
  proposals: CoverProposal[];
  /** The books the search found no cover for. */
  unmatched: CoverJob[];
  selected: ReadonlySet<string>;
  onToggle: (id: string) => void;
  /** Called with a book and the cover she chose for it from the other covers. */
  onChoose: (id: string, url: string) => void;
  onApply: () => void;
  onDiscard: () => void;
  /** Replaces the real token and server call of the "other covers" dialog (for stories and tests). */
  finderDeps?: CoverCandidatesDeps;
}) {
  const t = useTranslations("Backup.proposals");
  const [looking, setLooking] = useState<{
    id: string;
    title: string;
    author?: string;
    isbn?: string;
  } | null>(null);
  if (proposals.length === 0 && unmatched.length === 0) return null;
  const count = proposals.filter((p) => selected.has(p.id)).length;

  return (
    <section
      aria-labelledby="proposals-title"
      className="flex flex-col gap-4 rounded-card border border-border p-4"
    >
      {proposals.length > 0 && (
        <>
          <div>
            <h3 id="proposals-title" className="font-serif text-xl font-bold">
              {t("title", { count: proposals.length })}
            </h3>
            <p className="font-sans text-sm text-muted">{t("hint")}</p>
          </div>
          <ul className="flex flex-col gap-2">
            {proposals.map((proposal) => (
              <li
                key={proposal.id}
                className="flex flex-wrap items-center gap-2 rounded-card border border-border bg-surface p-2"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 has-focus-visible:ring-2 has-focus-visible:ring-accent">
                  <input
                    type="checkbox"
                    checked={selected.has(proposal.id)}
                    onChange={() => onToggle(proposal.id)}
                    className="size-5 shrink-0 accent-accent"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element -- the covers come from other sites */}
                  <img
                    src={proposal.url}
                    alt=""
                    className="h-16 w-11 shrink-0 rounded-card object-cover"
                  />
                  <span className="min-w-0 flex-1 font-serif leading-tight">
                    <span className="block font-bold">{proposal.title}</span>
                    {proposal.author && (
                      <span className="block text-sm italic text-muted">
                        {proposal.author}
                      </span>
                    )}
                    {proposal.match === "close" && (
                      <span className="mt-1 block font-sans text-xs text-muted">
                        {t("close")}
                      </span>
                    )}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => setLooking(proposal)}
                  aria-label={t("othersFor", { title: proposal.title })}
                  className={buttonStyles.quiet}
                >
                  {t("others")}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {unmatched.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="font-serif text-xl font-bold">
            {t("unmatchedTitle", { count: unmatched.length })}
          </h3>
          <p className="font-sans text-sm text-muted">{t("unmatchedHint")}</p>
          <ul className="flex flex-col gap-2">
            {unmatched.map((job) => (
              <li
                key={job.id}
                className="flex flex-wrap items-center gap-2 rounded-card border border-border bg-surface p-2"
              >
                <span className="min-w-0 flex-1 font-serif leading-tight">
                  <span className="block font-bold">{job.title}</span>
                  {job.author && (
                    <span className="block text-sm italic text-muted">
                      {job.author}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setLooking(job)}
                  aria-label={t("chooseFor", { title: job.title })}
                  className={buttonStyles.outline}
                >
                  {t("choose")}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {proposals.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={count === 0}
            onClick={onApply}
            className={buttonStyles.primary}
          >
            {t("apply", { count })}
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className={buttonStyles.quiet}
          >
            {t("discard")}
          </button>
        </div>
      )}

      {looking && (
        <CoverFinderDialog
          book={{
            isbn: looking.isbn,
            title: looking.title,
            author: looking.author,
          }}
          deps={finderDeps}
          onPick={(url) => {
            onChoose(looking.id, url);
            setLooking(null);
          }}
          onClose={() => setLooking(null)}
        />
      )}
    </section>
  );
}
