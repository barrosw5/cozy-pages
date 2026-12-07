import { getFirebase } from "./firebase";

/**
 * The signed-in person's Firebase ID token, to prove who they are to our server.
 * Firebase renews it when it is about to expire.
 *
 * @returns The token, or `null` if nobody is signed in or it could not be got (for example, offline).
 */
export async function getIdToken(): Promise<string | null> {
  try {
    return (await getFirebase().auth.currentUser?.getIdToken()) ?? null;
  } catch {
    return null;
  }
}
