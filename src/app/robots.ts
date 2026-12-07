import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Robots: the home page is open; the library, the book pages, the shared wishlists, the demo and the login are not listed. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/pt/library",
        "/en/library",
        "/pt/books",
        "/en/books",
        "/pt/try",
        "/en/try",
        "/pt/w",
        "/en/w",
        "/pt/login",
        "/en/login",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
