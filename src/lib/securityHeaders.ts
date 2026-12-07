/**
 * The paths the security headers are put on: every page and file except `/__/`, which is Firebase's sign-in
 * (`/__/auth/iframe` and `/__/auth/handler`, served from this site by a rewrite, see `next.config.ts`). The sign-in page
 * of Firebase is built to be framed and to talk to the page that opened it; a header like `X-Frame-Options` added to it
 * stops the sign-in with no message (the popup opens and then does nothing).
 */
export const SECURITY_HEADERS_SOURCE = "/((?!__/).*)";

/** The headers every page and file of the app gets. */
export const SECURITY_HEADERS = [
  // A file is only what its type says (a cover can never be run as a script).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Only this site can frame the app (clickjacking); a frame of our own pages is still fine.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Another site only learns which site she came from, never the address of a page.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Only this site may use the camera (the barcode scanner); nothing else is asked for.
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(), geolocation=()",
  },
] as const;
