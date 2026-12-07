/**
 * The address of the site, with no slash at the end. Search engines and social
 * networks need full addresses (sitemap, share image, `hreflang`). It comes from
 * `NEXT_PUBLIC_SITE_URL` and falls back to the Vercel address.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://cozy-pages.vercel.app"
).replace(/\/$/, "");
