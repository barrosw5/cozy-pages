import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { homeRedirectTarget, SIGNED_IN_COOKIE } from "./lib/homeRedirect";

const intl = createMiddleware(routing);

/**
 * Chooses the language (next-intl) and, for someone who is signed in, sends the
 * home page straight to the library, before any of the product page is sent.
 */
export default function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const target = homeRedirectTarget({
    pathname,
    hasHomeFlag: searchParams.has("home"),
    signedInHint: request.cookies.get(SIGNED_IN_COOKIE)?.value === "1",
    cookieLocale: request.cookies.get("NEXT_LOCALE")?.value,
    locales: routing.locales,
    defaultLocale: routing.defaultLocale,
  });
  if (target) {
    return NextResponse.redirect(new URL(target, request.url));
  }
  return intl(request);
}

export const config = {
  // Everything except /api, /_next, /_vercel, /__ (Firebase sign-in) and files with an extension (favicon, images...)
  matcher: "/((?!api|_next|_vercel|__|.*\\..*).*)",
};
