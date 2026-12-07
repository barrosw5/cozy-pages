/** The cookie that says "someone is signed in on this device". It is a hint for the first redirect only: the library still checks the real session. */
export const SIGNED_IN_COOKIE = "cozypages-in";

/**
 * Where to send a visitor who opens the home page while signed in, before the
 * page is even sent (so the product page never shows for a moment).
 *
 * @param input.pathname - The address path, for example `/`, `/pt` or `/en/library`.
 * @param input.hasHomeFlag - Whether the address has `?home` (the logo links there: she chose to read the home page).
 * @param input.signedInHint - Whether the signed-in cookie is set.
 * @param input.cookieLocale - The language the app remembered (`NEXT_LOCALE`), if any.
 * @param input.locales - The languages of the app.
 * @param input.defaultLocale - The language used when nothing says which.
 * @returns The path of the library to go to, or `null` to show the page as usual.
 */
export function homeRedirectTarget(input: {
  pathname: string;
  hasHomeFlag: boolean;
  signedInHint: boolean;
  cookieLocale?: string;
  locales: readonly string[];
  defaultLocale: string;
}): string | null {
  if (!input.signedInHint || input.hasHomeFlag) return null;
  const parts = input.pathname.split("/").filter(Boolean);
  // Only the home page: nothing after the language (or nothing at all).
  const first = parts[0];
  const isHome =
    parts.length === 0 ||
    (parts.length === 1 &&
      first !== undefined &&
      input.locales.includes(first));
  if (!isHome) return null;
  const locale =
    first !== undefined && input.locales.includes(first)
      ? first
      : input.cookieLocale !== undefined &&
          input.locales.includes(input.cookieLocale)
        ? input.cookieLocale
        : input.defaultLocale;
  return `/${locale}/library`;
}
