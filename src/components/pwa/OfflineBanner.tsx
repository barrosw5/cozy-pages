"use client";

import { useTranslations } from "next-intl";

/**
 * A small message at the foot of the screen while there is no connection: the
 * app keeps working, changes are kept on the device and sent when the
 * connection is back. It shows nothing while online. It only shows what it is given.
 */
export function OfflineBanner({ offline }: { offline: boolean }) {
  const t = useTranslations("Pwa");
  if (!offline) return null;

  return (
    <p
      role="status"
      className="fixed bottom-4 left-4 z-40 animate-rise max-w-sm rounded-card border border-border bg-surface px-4 py-2 font-sans text-sm text-foreground shadow-xl"
    >
      {t("offline")}
    </p>
  );
}
