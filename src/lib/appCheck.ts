/**
 * Whether the app should start Firebase App Check (the proof, sent with every request to Firebase,
 * that it comes from this app and not from a script that copied the public keys).
 *
 * It needs a reCAPTCHA site key, a browser (there is no reCAPTCHA on the server), and no emulators (they
 * check nothing, and reCAPTCHA would only slow the tests down).
 *
 * @param options.siteKey - `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, if it is set.
 * @param options.emulators - Whether `NEXT_PUBLIC_USE_EMULATORS` is `"true"`.
 * @param options.browser - Whether the code runs in a browser.
 * @returns The site key to use, or `null` when App Check must stay off.
 */
export function appCheckSiteKey({
  siteKey,
  emulators,
  browser,
}: {
  siteKey: string | undefined;
  emulators: boolean;
  browser: boolean;
}): string | null {
  const key = siteKey?.trim();
  if (!key || emulators || !browser) return null;
  return key;
}
