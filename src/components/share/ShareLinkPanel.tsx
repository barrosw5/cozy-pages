"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import type { ShareView } from "@/hooks/useShare";

const button =
  "min-h-11 rounded-card px-4 font-sans text-sm font-medium focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50";

/**
 * The share page's controls: what is shared, the link to copy while she is
 * sharing, and the buttons to start or stop. It only shows and sends events.
 */
export function ShareLinkPanel({
  view,
  url,
  onStart,
  onStop,
  copyText = async (text) => navigator.clipboard.writeText(text),
}: {
  view: ShareView;
  /** The full link a friend opens, when she is sharing. */
  url: string | null;
  onStart: () => void;
  onStop: () => void;
  /** Puts the link on the clipboard (replaceable in stories). */
  copyText?: (text: string) => Promise<void>;
}) {
  const t = useTranslations("Share");
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const linkId = useId();

  if (view.share === undefined) {
    return (
      <p role="status" className="font-serif italic text-muted">
        {t("loading")}
      </p>
    );
  }
  if (view.demo) {
    return <p className="font-serif text-muted">{t("demo")}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {view.share === null ? (
        <>
          <p className="font-serif text-muted">
            {t("notSharing", { count: view.count })}
          </p>
          <button
            type="button"
            onClick={onStart}
            disabled={view.busy}
            className={`${button} w-fit bg-accent text-accent-foreground`}
          >
            {t("start")}
          </button>
        </>
      ) : (
        <>
          <p className="font-serif">{t("sharing", { count: view.count })}</p>
          <div className="flex flex-col gap-1">
            <label htmlFor={linkId} className="font-sans text-sm text-muted">
              {t("linkLabel")}
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id={linkId}
                readOnly
                value={url ?? ""}
                onFocus={(event) => event.target.select()}
                className="min-h-11 min-w-48 flex-1 rounded-card border border-border bg-surface px-3 font-sans text-sm text-foreground focus-visible:ring-2 focus-visible:ring-accent"
              />
              <button
                type="button"
                disabled={!url}
                onClick={() =>
                  url &&
                  copyText(url).then(
                    () => setCopied("yes"),
                    () => setCopied("no"),
                  )
                }
                className={`${button} bg-accent text-accent-foreground`}
              >
                {t("copy")}
              </button>
            </div>
            <p role="status" className="font-sans text-sm text-muted">
              {copied === "yes" && t("copied")}
              {copied === "no" && t("copyFailed")}
            </p>
          </div>
          <button
            type="button"
            onClick={onStop}
            disabled={view.busy}
            className={`${button} w-fit border border-danger text-danger hover:bg-danger hover:text-background`}
          >
            {t("stop")}
          </button>
          <p className="font-sans text-sm text-muted">{t("stopNote")}</p>
        </>
      )}
      {view.failed && (
        <p role="alert" className="font-serif text-danger">
          {t("failed")}
        </p>
      )}
    </div>
  );
}
