import { bearerToken, verifyIdToken } from "@/lib/idToken";
import { searchBooks } from "@/lib/searchBooks";

/**
 * Finds the cover (and facts) of a book by its title and author, for the books
 * that came from a spreadsheet. See `docs/API.md`.
 *
 * @param request - `GET /api/books/search?title=...&author=...` with `Authorization: Bearer <Firebase ID token>`.
 * @returns 200 with the book and how sure it is (`match`: `sure` or `close`), 400 without a title, 401 without a valid token,
 *   404 when no provider has a confident match, 502 when the providers could not be reached.
 */
export async function GET(request: Request): Promise<Response> {
  const token = bearerToken(request.headers.get("authorization"));
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!token || !apiKey || !(await verifyIdToken(token, apiKey))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const params = new URL(request.url).searchParams;
  const title = (params.get("title") ?? "").trim().slice(0, 300);
  const author = (params.get("author") ?? "").trim().slice(0, 200);
  if (!title) return Response.json({ error: "invalid_title" }, { status: 400 });

  const outcome = await searchBooks(
    { title, author: author || undefined },
    { googleKey: process.env.GOOGLE_BOOKS_KEY },
  );
  if (outcome === "not_found") {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
  if (outcome === "unavailable") {
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
  return Response.json({ result: outcome.result, match: outcome.match });
}
