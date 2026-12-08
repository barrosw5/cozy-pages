"use client";

import { useTranslations } from "next-intl";
import { useEffect, type ReactNode } from "react";
import { StateMessage } from "@/components/shared/StateMessage";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "@/i18n/navigation";

/** Shows the content only to signed-in users. Without a session, it redirects to the login page. */
export function AuthGate({ children }: { children: ReactNode }) {
  const t = useTranslations("Auth");
  const router = useRouter();
  const { state } = useAuth();

  useEffect(() => {
    if (state.status === "signedOut") router.replace("/login");
  }, [state.status, router]);

  if (state.status !== "signedIn") {
    return <StateMessage kind="loading">{t("loading")}</StateMessage>;
  }

  return <>{children}</>;
}
