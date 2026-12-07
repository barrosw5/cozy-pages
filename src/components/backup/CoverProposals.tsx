"use client";

import { useTranslations } from "next-intl";
import { buttonStyles } from "@/components/ui/buttonStyles";
import type { CoverProposal } from "@/hooks/useCoverProposals";

/**
 * The covers that were found, for her to check before anything is saved: each with
 * the book it is for. The ones that are surely the book start chosen; the ones that only
 * look like it ("Maias" for "Os Maias") start unchosen and are marked, so she can look.
 * It only shows and sends events.
 */
export function CoverProposals({
  proposals,
  selected,
  onToggle,
  onApply,
  onDiscard,
}: {
  proposals: CoverProposal[];
  selected: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onApply: () => void;
  onDiscard: () => void;
}) {
  const t = useTranslations("Backup.proposals");
  if (proposals.length === 0) return null;
  const count = proposals.filter((p) => selected.has(p.id)).length;

  return (
    <section
      aria-labelledby="proposals-title"
      className="flex flex-col gap-4 rounded-card border border-border p-4"
    >
      <div>
        <h3 id="proposals-title" className="font-serif text-xl font-bold">
          {t("title", { count: proposals.length })}
        </h3>
        <p className="font-sans text-sm text-muted">{t("hint")}</p>
      </div>
      <ul className="flex flex-col gap-2">
        {proposals.map((proposal) => (
          <li key={proposal.id}>
            <label className="flex cursor-pointer items-center gap-3 rounded-card border border-border bg-surface p-2 has-focus-visible:ring-2 has-focus-visible:ring-accent">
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
          </li>
        ))}
      </ul>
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
    </section>
  );
}
