import { useTranslations } from "next-intl";
import type { CoverSearchState } from "@/hooks/useCoverSearch";

/** Tells how the search for covers of the imported books is going, and lets her stop it. */
export function CoverSearchStatus({
  state,
  onStop,
}: {
  state: CoverSearchState;
  onStop: () => void;
}) {
  const t = useTranslations("Backup");
  if (state.status === "idle") return null;

  const message =
    state.status === "running"
      ? t("covers.running", { done: state.done, total: state.total })
      : state.status === "finished"
        ? t("covers.finished", { found: state.found, total: state.total })
        : t(`covers.stopped.${state.reason}`, { found: state.found });

  return (
    <div className="flex flex-col gap-2 rounded-card border border-border bg-surface p-4">
      <p role="status" className="font-serif">
        {message}
      </p>
      {state.status === "running" && (
        <progress
          aria-label={message}
          value={state.done}
          max={state.total}
          className="h-2 w-full accent-accent"
        />
      )}
      {state.status === "running" && (
        <button
          type="button"
          onClick={onStop}
          className="min-h-11 w-fit rounded-card px-3 font-sans text-sm text-muted underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("covers.stop")}
        </button>
      )}
      <p className="font-sans text-xs text-muted">{t("covers.note")}</p>
    </div>
  );
}
