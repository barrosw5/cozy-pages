"use client";

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "@/i18n/navigation";

/**
 * Sends someone who is already signed in straight to their library. It shows
 * nothing. An address with `?home` (the app's logo links there) is the person
 * choosing to read the home page, so it stays.
 */
export function SignedInRedirect() {
  const router = useRouter();
  const { state } = useAuth();

  useEffect(() => {
    const wantsHome = new URLSearchParams(window.location.search).has("home");
    if (state.status === "signedIn" && !wantsHome) router.replace("/library");
  }, [state.status, router]);

  return null;
}
