"use client";

import { useTranslations } from "next-intl";

/**
 * A message at the bottom of the screen when a new version of the app is
 * ready: "Update" starts using it (the page reloads once), "Later" hides the message.
 * It only shows and sends events; `useServiceWorker` knows when a version is ready.
 */
export function UpdateNotice({
  onUpdate,
  onDismiss,
}: {
  onUpdate: () => void;
  onDismiss: () => void;
}) {
  const t = useTranslations("Pwa");

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-50 animate-rise mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-card border border-border bg-surface p-4 font-sans text-sm text-foreground shadow-xl"
    >
      <p className="min-w-0 flex-1">{t("updateReady")}</p>
      <button
        type="button"
        onClick={onUpdate}
        className="min-h-11 rounded-card bg-accent px-4 font-medium text-accent-foreground focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        {t("update")}
      </button>
      <button
        type="button"
        onClick={onDismiss}
        className="min-h-11 rounded-card border border-border px-4 hover:bg-background focus-visible:ring-2 focus-visible:ring-accent"
      >
        {t("later")}
      </button>
    </div>
  );
}
