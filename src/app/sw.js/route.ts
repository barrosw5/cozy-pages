import { routing } from "@/i18n/routing";
import { precachePages, serviceWorkerSource } from "@/lib/serviceWorker";

/**
 * The service worker, which lets the app open and work with no internet. It
 * is built with the version of the deploy, so every deploy gives the browser a
 * different file and it installs the new version. See `docs/API.md`.
 *
 * @returns 200, JavaScript that the browser must always check again (`no-cache`).
 */
export function GET(): Response {
  const version =
    process.env.VERCEL_GIT_COMMIT_SHA ??
    process.env.npm_package_version ??
    "dev";
  return new Response(
    serviceWorkerSource({
      version,
      pages: precachePages(routing.locales),
      locales: routing.locales,
    }),
    {
      headers: {
        "content-type": "text/javascript; charset=utf-8",
        // A service worker file must never be served from a cache, or an update would never arrive.
        "cache-control": "no-cache, max-age=0",
        // It controls the whole site, even though it is a file of its own.
        "service-worker-allowed": "/",
      },
    },
  );
}
