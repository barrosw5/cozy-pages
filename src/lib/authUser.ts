/** The signed-in user, with only what the app needs. */
export type AuthUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
};

/** The session state: still checking, signed out, or signed in. */
export type AuthState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; user: AuthUser };

/**
 * Reduces a Firebase user to what the app uses.
 *
 * @param user - The Firebase user, or `null` if there is no session.
 * @returns The `signedIn` or `signedOut` state.
 */
export function toAuthState(
  user: {
    uid: string;
    email: string | null;
    displayName: string | null;
  } | null,
): AuthState {
  if (!user) return { status: "signedOut" };
  return {
    status: "signedIn",
    user: { uid: user.uid, email: user.email, displayName: user.displayName },
  };
}

/** Firebase error codes for which it is worth trying the redirect sign-in. */
const REDIRECT_FALLBACK_CODES = [
  "auth/popup-blocked",
  "auth/operation-not-supported-in-this-environment",
  "auth/web-storage-unsupported",
];

/**
 * Tells whether a popup sign-in error should lead to trying the redirect sign-in
 * (it happens on iPhone Safari, which blocks popups and third-party storage).
 *
 * @param error - The error caught while signing in.
 * @returns `true` if the redirect should be tried.
 */
export function shouldFallbackToRedirect(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return false;
  }
  return REDIRECT_FALLBACK_CODES.includes(String(error.code));
}

/**
 * Tells whether a sign-in error is just the user closing the popup (not a failure to show).
 *
 * @param error - The error caught while signing in.
 * @returns `true` if the user cancelled.
 */
export function isSignInCancelled(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return false;
  }
  return (
    error.code === "auth/popup-closed-by-user" ||
    error.code === "auth/cancelled-popup-request"
  );
}
