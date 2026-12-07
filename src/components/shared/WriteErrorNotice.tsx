"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import {
  dismissWriteError,
  getWriteError,
  subscribeWriteError,
} from "@/lib/writeErrors";

/**
 * A message at the bottom of the screen when the server did not keep a change
 * (for example, the database rules refused it). Without it the book would
 * vanish without a word. It stays until it is dismissed.
 */
export function WriteErrorNotice() {
  const t = useTranslations("Errors");
  const error = useSyncExternalStore(
    subscribeWriteError,
    getWriteError,
    () => null,
  );
  if (!error) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-4 bottom-4 z-50 animate-rise mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-card border border-danger bg-surface p-4 font-sans text-sm text-foreground shadow-xl"
    >
      <p className="min-w-0 flex-1">{t(`write.${error}`)}</p>
      <button
        type="button"
        onClick={dismissWriteError}
        className="min-h-11 rounded-card border border-border px-4 hover:bg-background focus-visible:ring-2 focus-visible:ring-accent"
      >
        {t("write.dismiss")}
      </button>
    </div>
  );
}
