import { describe, expect, it } from "vitest";
import { SECURITY_HEADERS, SECURITY_HEADERS_SOURCE } from "./securityHeaders";

/** The way Next reads a `source`: it must match the whole path. */
const matches = (path: string) =>
  new RegExp(`^${SECURITY_HEADERS_SOURCE}$`).test(path);

describe("security headers", () => {
  it("are put on the pages and files of the app", () => {
    for (const path of [
      "/",
      "/pt",
      "/pt/library",
      "/en/books/abc",
      "/sw.js",
      "/_next/static/a.js",
      "/icons/icon-192.png",
      "/manifest.webmanifest",
    ])
      expect(matches(path), path).toBe(true);
  });

  it("are never put on Firebase's sign-in (regression: the sign-in iframe was refused and the Google popup did nothing)", () => {
    for (const path of [
      "/__/auth/iframe",
      "/__/auth/handler",
      "/__/auth/links",
      "/__/firebase/init.json",
    ])
      expect(matches(path), path).toBe(false);
  });

  it("let the site frame its own pages, and nobody else", () => {
    const frame = SECURITY_HEADERS.find((h) => h.key === "X-Frame-Options");
    expect(frame?.value).toBe("SAMEORIGIN");
  });
});
