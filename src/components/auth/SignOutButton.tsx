"use client";

import { useTranslations } from "next-intl";
import { useAuth } from "@/hooks/useAuth";

/**
 * The button that signs the person out, with its icon. On a narrow screen only
 * the icon shows (the name stays for screen readers), so the top bar fits. From `sm` up it has a fixed width, so a label of another length (Sair, Sign out) never moves its neighbours.
 */
export function SignOutButton() {
  const t = useTranslations("Auth");
  const { signOut } = useAuth();

  return (
    <button
      type="button"
      onClick={() => void signOut()}
      className="flex min-h-11 min-w-11 items-center justify-center gap-2 whitespace-nowrap rounded-card px-3 sm:w-28 font-sans text-sm text-muted hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 4h3.5A1.5 1.5 0 0 1 19 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14M10 8l-4 4m0 0 4 4m-4-4h10" />
      </svg>
      <span className="max-sm:sr-only">{t("signOut")}</span>
    </button>
  );
}
