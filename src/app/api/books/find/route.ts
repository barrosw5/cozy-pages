import { findBooks } from "@/lib/findBooks";
import { bearerToken, verifyIdToken } from "@/lib/idToken";

/**
 * Searches for books by title (and author) for a signed-in person, so she can
 * choose one when adding a book. See `docs/API.md`.
 *
 * @param request - `GET /api/books/find?q=...` with `Authorization: Bearer <Firebase ID token>`.
 * @returns 200 with up to eight candidates (possibly none), 400 when the text is too short,
 *   401 without a valid token, 502 when the providers could not be reached.
 */
export async function GET(request: Request): Promise<Response> {
  const token = bearerToken(request.headers.get("authorization"));
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!token || !apiKey || !(await verifyIdToken(token, apiKey))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const text = (new URL(request.url).searchParams.get("q") ?? "")
    .trim()
    .slice(0, 200);
  if (text.length < 2) {
    return Response.json({ error: "invalid_query" }, { status: 400 });
  }

  const outcome = await findBooks(text, {
    googleKey: process.env.GOOGLE_BOOKS_KEY,
  });
  return outcome.status === "found"
    ? Response.json({ results: outcome.results })
    : Response.json({ error: "unavailable" }, { status: 502 });
}
