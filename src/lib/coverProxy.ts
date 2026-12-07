/** The sites a cover may be fetched from by our server. Anything else is refused. */
const ALLOWED_HOSTS = [
  "books.google.com",
  "books.googleusercontent.com",
  "covers.openlibrary.org",
  "archive.org",
];

/**
 * Whether the server may fetch this address as a cover: an `https` address on
 * one of the cover sites (or a subdomain of archive.org, where Open Library keeps its images).
 * This is what stops the cover proxy from being used to reach other servers.
 *
 * @param address - The address, as received from the browser.
 * @returns The parsed address if it is allowed, otherwise `null`.
 */
export function allowedCoverUrl(address: string): URL | null {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port)
    return null;
  const host = url.hostname.toLowerCase();
  const ok = ALLOWED_HOSTS.some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`),
  );
  return ok ? url : null;
}

/** The biggest cover the proxy hands over (bytes). Real covers are a few hundred KB. */
export const MAX_COVER_BYTES = 3 * 1024 * 1024;

/** What `fetchCover` gives back: the image, or the reason there is none. */
export type CoverFetch =
  | { ok: true; bytes: ArrayBuffer; contentType: string }
  | {
      ok: false;
      reason: "forbidden" | "not_found" | "too_big" | "not_image" | "failed";
    };

/**
 * Fetches a cover image for the browser. Redirects are followed by hand, and
 * every address on the way must be an allowed one (Open Library redirects to
 * archive.org), so a redirect can never lead the server to another site.
 *
 * @param address - The cover's address.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns The image bytes and type, or the reason it could not be given.
 */
export async function fetchCover(
  address: string,
  fetchImpl: typeof fetch = fetch,
): Promise<CoverFetch> {
  let url = allowedCoverUrl(address);
  for (let hop = 0; hop < 4; hop += 1) {
    if (!url) return { ok: false, reason: "forbidden" };
    let response: Response;
    try {
      response = await fetchImpl(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      return { ok: false, reason: "failed" };
    }
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      url = location
        ? allowedCoverUrl(new URL(location, url).toString())
        : null;
      continue;
    }
    if (response.status === 404) return { ok: false, reason: "not_found" };
    if (!response.ok) return { ok: false, reason: "failed" };
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/"))
      return { ok: false, reason: "not_image" };
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > MAX_COVER_BYTES)
      return { ok: false, reason: "too_big" };
    return { ok: true, bytes, contentType };
  }
  return { ok: false, reason: "failed" };
}
