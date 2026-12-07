"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SIGNED_IN_COOKIE } from "@/lib/homeRedirect";
import { observeAuth, signInWithGoogle, signOutUser } from "@/lib/auth";
import type { AuthState } from "@/lib/authUser";

export type AuthContextValue = {
  /** Session state: `loading`, `signedOut` or `signedIn` (with the user). */
  state: AuthState;
  /** Whether the last sign-in failed (a popup closed by the user does not count). */
  signInFailed: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

/** Exported so stories and tests can provide a fake state. */
export const AuthContext = createContext<AuthContextValue | null>(null);

/** Holds the session state and shares it with the whole app. Mounted once in the layout. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });
  const [signInFailed, setSignInFailed] = useState(false);

  useEffect(() => observeAuth(setState), []);

  // A cookie says "signed in" so the server can send the home page straight to the library
  // (the library still checks the real session). It goes when she signs out.
  useEffect(() => {
    if (state.status === "signedIn") {
      document.cookie = `${SIGNED_IN_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
    } else if (state.status === "signedOut") {
      document.cookie = `${SIGNED_IN_COOKIE}=; path=/; max-age=0; samesite=lax`;
    }
  }, [state.status]);

  const signIn = useCallback(async () => {
    setSignInFailed(false);
    try {
      await signInWithGoogle();
    } catch {
      setSignInFailed(true);
    }
  }, []);

  const value = useMemo(
    () => ({ state, signInFailed, signIn, signOut: signOutUser }),
    [state, signInFailed, signIn],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

/**
 * The current session and the sign-in and sign-out actions.
 *
 * @throws Error if used outside the `AuthProvider`.
 */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside the AuthProvider");
  return value;
}
