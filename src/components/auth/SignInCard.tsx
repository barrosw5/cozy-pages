"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "@/i18n/navigation";

/** The login screen: one button to sign in with Google. If already signed in, it goes to the library. */
export function SignInCard() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const { state, signInFailed, signIn } = useAuth();

  useEffect(() => {
    if (state.status === "signedIn") router.replace("/library");
  }, [state.status, router]);

  return (
    <main className="relative flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="absolute right-4 top-4">
        <LanguageToggle />
      </div>
      <h1 className="text-3xl font-semibold">{t("signInTitle")}</h1>
      <button
        type="button"
        onClick={() => void signIn()}
        disabled={state.status !== "signedOut"}
        className="rounded-lg border border-border px-4 py-3 disabled:opacity-50"
      >
        {state.status === "loading" ? t("loading") : t("signInWithGoogle")}
      </button>
      {signInFailed && <p role="alert">{t("signInFailed")}</p>}
    </main>
  );
}
