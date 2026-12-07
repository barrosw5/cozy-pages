import type { ReactNode } from "react";

/**
 * A whole-page message for when something goes wrong (an error, a page that does not exist): what
 * happened, what to do, and a way back. It never depends on the app's data or on any provider, so it can
 * always be drawn, even when the rest of the page could not. It only shows what it is given.
 */
export function ErrorScreen({
  title,
  message,
  homeLabel,
  homeHref,
  retryLabel,
  onRetry,
  extra,
}: {
  title: string;
  message: string;
  homeLabel: string;
  /** Where "go to the start" leads (a plain link, so it works even if the router is the thing that broke). */
  homeHref: string;
  /** The label of "try again". Leave it out, with `onRetry`, for a page that does not exist (trying again would not help). */
  retryLabel?: string;
  onRetry?: () => void;
  /** Something small under the message (for example, the language switch). */
  extra?: ReactNode;
}) {
  const button =
    "inline-flex min-h-11 items-center justify-center rounded-card px-5 font-sans text-base font-medium focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
      <h1 className="font-serif text-4xl font-bold text-balance">{title}</h1>
      <p className="max-w-md font-serif text-lg text-muted text-balance">
        {message}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {retryLabel && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className={`${button} bg-accent text-accent-foreground hover:bg-foreground hover:text-background`}
          >
            {retryLabel}
          </button>
        )}
        <a
          href={homeHref}
          className={`${button} border border-border text-foreground hover:border-foreground hover:bg-surface`}
        >
          {homeLabel}
        </a>
      </div>
      {extra}
    </main>
  );
}
