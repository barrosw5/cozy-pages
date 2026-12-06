import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import { getFirebase } from "./firebase";
import {
  isSignInCancelled,
  shouldFallbackToRedirect,
  toAuthState,
  type AuthState,
} from "./authUser";

/**
 * Calls back whenever the session changes (and right away, with the current state).
 *
 * @param onChange - Called with the new session state.
 * @returns A function that stops listening.
 */
export function observeAuth(onChange: (state: AuthState) => void): () => void {
  return onAuthStateChanged(getFirebase().auth, (user) =>
    onChange(toAuthState(user)),
  );
}

/**
 * Signs in with a Google account. It tries a popup; if the browser blocks it (for
 * example on iPhone) it falls back to a redirect, and the page reloads already signed in.
 *
 * @returns Resolves when the user is signed in, or if they cancelled.
 * @throws Error with the Firebase code if the sign-in fails for any other reason.
 */
export async function signInWithGoogle(): Promise<void> {
  const { auth } = getFirebase();
  const provider = new GoogleAuthProvider();

  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    if (isSignInCancelled(error)) return;
    if (shouldFallbackToRedirect(error)) {
      await signInWithRedirect(auth, provider);
      return;
    }
    throw error;
  }
}

/**
 * Ends the session.
 *
 * @returns Resolves when the user is signed out.
 */
export async function signOutUser(): Promise<void> {
  await signOut(getFirebase().auth);
}
