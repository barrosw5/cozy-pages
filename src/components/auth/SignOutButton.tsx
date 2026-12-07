"use client";

import { useTranslations } from "next-intl";
import { useAuth } from "@/hooks/useAuth";
import { menuItem } from "@/components/ui/menuStyles";

/** An item of the account menu that signs the person out, with its icon. */
export function SignOutButton() {
  const t = useTranslations("Auth");
  const { signOut } = useAuth();

  return (
    <button type="button" onClick={() => void signOut()} className={menuItem}>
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
      {t("signOut")}
    </button>
  );
}
