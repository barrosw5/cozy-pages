import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import {
  SECURITY_HEADERS,
  SECURITY_HEADERS_SOURCE,
} from "./src/lib/securityHeaders";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Sign-in helper pages are served from our own domain. Safari on iPhone blocks
  // third-party storage, which breaks sign-in when authDomain is firebaseapp.com.
  async rewrites() {
    return [
      {
        source: "/__/auth/:path*",
        destination: "https://justread-62ef9.firebaseapp.com/__/auth/:path*",
      },
    ];
  },
  // Headers every page and file gets, except Firebase's sign-in (see `src/lib/securityHeaders.ts`). No CSP yet: it has to
  // be tested against Firebase, the sign-in popup, the 3D scene and the covers before it is switched on (docs/SECURITY.md).
  async headers() {
    return [
      {
        source: SECURITY_HEADERS_SOURCE,
        headers: SECURITY_HEADERS.map((header) => ({ ...header })),
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
