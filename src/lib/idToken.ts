import { z } from "zod";

const lookupSchema = z.object({
  users: z.array(z.object({ localId: z.string().min(1) })).min(1),
});

/**
 * Checks a Firebase ID token (the proof that someone is signed in) using
 * Google's own check, so the server needs no extra library or secret.
 *
 * @param token - The ID token the browser sent.
 * @param apiKey - The Firebase web API key.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The person's uid, or `null` if the token is not valid (or the check could not be made).
 */
export async function verifyIdToken(
  token: string,
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  try {
    const response = await fetchImpl(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idToken: token }),
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!response.ok) return null;
    const parsed = lookupSchema.safeParse(await response.json());
    return parsed.success ? (parsed.data.users[0]?.localId ?? null) : null;
  } catch {
    return null;
  }
}

/**
 * Reads the token from an `Authorization: Bearer <token>` header.
 *
 * @param header - The header's value, if there is one.
 * @returns The token, or `null`.
 */
export function bearerToken(header: string | null): string | null {
  const match = header?.match(/^Bearer\s+(\S+)$/i);
  return match?.[1] ?? null;
}
