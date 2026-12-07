"use client";

import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/LinkButton";
import { useAuth } from "@/hooks/useAuth";

/** In the home page's top bar: "Sign in" for a visitor, and the way back to the library for someone who is signed in. */
export function LibraryOrSignIn() {
  const t = useTranslations("Home");
  const { state } = useAuth();
  const signedIn = state.status === "signedIn";

  return (
    <LinkButton
      href={signedIn ? "/library" : "/login"}
      look="quiet"
      className="px-3 text-sm max-md:hidden"
    >
      {signedIn ? t("nav.library") : t("nav.signIn")}
    </LinkButton>
  );
}
