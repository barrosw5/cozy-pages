"use client";

import { useTranslations } from "next-intl";
import { useAuth } from "@/hooks/useAuth";

/** A small button that signs the person out. */
export function SignOutButton() {
  const t = useTranslations("Auth");
  const { signOut } = useAuth();

  return (
    <button
      type="button"
      onClick={() => void signOut()}
      className="min-h-11 rounded-card px-3 font-sans text-sm text-muted underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
    >
      {t("signOut")}
    </button>
  );
}
