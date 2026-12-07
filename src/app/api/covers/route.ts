import { fetchCover } from "@/lib/coverProxy";
import { bearerToken, verifyIdToken } from "@/lib/idToken";

/**
 * Hands a cover image to the browser through our own server, so the browser may
 * read its pixels (Google's covers send no CORS headers) and take the colour of
 * the spine. Only a few cover sites are allowed. See `docs/API.md`.
 *
 * @param request - `GET /api/covers?url=<cover address>` with `Authorization: Bearer <Firebase ID token>`.
 * @returns 200 with the image, 400 for an address that is not allowed, 401 without a
 *   valid token, 404 when the image does not exist, 413 when it is too big, 502 otherwise.
 */
export async function GET(request: Request): Promise<Response> {
  const token = bearerToken(request.headers.get("authorization"));
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!token || !apiKey || !(await verifyIdToken(token, apiKey))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const address = new URL(request.url).searchParams.get("url") ?? "";
  const cover = await fetchCover(address);
  if (cover.ok) {
    return new Response(cover.bytes, {
      headers: {
        "content-type": cover.contentType,
        "cache-control": "private, max-age=86400",
      },
    });
  }
  const status = {
    forbidden: 400,
    not_found: 404,
    too_big: 413,
    not_image: 502,
    failed: 502,
  }[cover.reason];
  return Response.json({ error: cover.reason }, { status });
}
