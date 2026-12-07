import { bearerToken, verifyIdToken } from "@/lib/idToken";
import { lookupIsbn } from "@/lib/lookupIsbn";

/**
 * Finds a book by ISBN for a signed-in person, asking Google Books (with the
 * key kept on the server) and Open Library. See `docs/API.md`.
 *
 * @param request - `GET /api/books/lookup?isbn=...` with `Authorization: Bearer <Firebase ID token>`.
 * @returns 200 with the book, 400 for an invalid ISBN, 401 without a valid token,
 *   404 when no provider knows the ISBN, 502 when the providers could not be reached.
 */
export async function GET(request: Request): Promise<Response> {
  const token = bearerToken(request.headers.get("authorization"));
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!token || !apiKey || !(await verifyIdToken(token, apiKey))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const isbn = new URL(request.url).searchParams.get("isbn") ?? "";
  const outcome = await lookupIsbn(isbn, {
    googleKey: process.env.GOOGLE_BOOKS_KEY,
  });
  switch (outcome.status) {
    case "found":
      return Response.json({ result: outcome.result });
    case "invalid_isbn":
      return Response.json({ error: "invalid_isbn" }, { status: 400 });
    case "not_found":
      return Response.json({ error: "not_found" }, { status: 404 });
    case "unavailable":
      return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
