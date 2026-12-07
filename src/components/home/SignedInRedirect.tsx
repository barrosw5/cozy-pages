"use client";

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "@/i18n/navigation";

/** Sends someone who is already signed in straight to their library. It shows nothing. */
export function SignedInRedirect() {
  const router = useRouter();
  const { state } = useAuth();

  useEffect(() => {
    if (state.status === "signedIn") router.replace("/library");
  }, [state.status, router]);

  return null;
}
