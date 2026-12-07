"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { getToast, subscribeToast } from "@/lib/toast";

/**
 * A brief confirmation at the foot of the screen ("Saved"), with a check mark:
 * it does not stop her, needs no tap, and goes away by itself. It is announced
 * politely to screen readers. A failure is the opposite (`WriteErrorNotice`: it
 * stays, says what to do, and has a button).
 */
export function Toast() {
  const t = useTranslations("Toast");
  const message = useSyncExternalStore(subscribeToast, getToast, () => null);
  // The region is always there, so a screen reader hears the message when it is put in.
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex justify-center"
    >
      {message && (
        <p
          key={message.id}
          className="flex animate-rise items-center gap-2 rounded-card border border-border bg-surface px-4 py-3 font-sans text-sm text-foreground shadow-xl"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5 shrink-0 fill-none stroke-accent"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="m8 12.5 2.8 2.8L16 9.5" />
          </svg>
          {t(message.kind)}
        </p>
      )}
    </div>
  );
}
