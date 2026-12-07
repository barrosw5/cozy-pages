import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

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
  // Headers every page and file gets. No CSP yet: it has to be tested against Firebase, the sign-in popup,
  // the 3D scene and the covers before it is switched on (see docs/SECURITY.md).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // A file is only what its type says (a cover can never be run as a script).
          { key: "X-Content-Type-Options", value: "nosniff" },
          // The app cannot be framed by another site (clickjacking).
          { key: "X-Frame-Options", value: "DENY" },
          // Another site only learns which site she came from, never the address of a page.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Only this site may use the camera (the barcode scanner); nothing else is asked for.
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(), geolocation=()",
          },
        ],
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
