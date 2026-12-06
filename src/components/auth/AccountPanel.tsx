"use client";

import { useTranslations } from "next-intl";
import { useAuth } from "@/hooks/useAuth";

/** Shows who is signed in (name, email and uid) and the sign-out button. */
export function AccountPanel() {
  const t = useTranslations("Auth");
  const { state, signOut } = useAuth();

  if (state.status !== "signedIn") return null;
  const { user } = state;

  return (
    <section className="flex flex-col items-center gap-2 p-6 text-center">
      <p>{t("signedInAs", { name: user.displayName ?? user.email ?? "" })}</p>
      <p>{t("yourUid", { uid: user.uid })}</p>
      <button
        type="button"
        onClick={() => void signOut()}
        className="rounded-lg border border-foreground px-4 py-2"
      >
        {t("signOut")}
      </button>
    </section>
  );
}
