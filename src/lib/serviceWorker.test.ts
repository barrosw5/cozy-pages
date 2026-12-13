import { describe, expect, it } from "vitest";
import {
  COVER_HOSTS,
  precachePages,
  serviceWorkerSource,
} from "./serviceWorker";

describe("precachePages", () => {
  it("lists the app's pages in every language", () => {
    const pages = precachePages(["pt", "en"]);
    expect(pages).toContain("/pt/library");
    expect(pages).not.toContain("/en/books/new");
    expect(pages).toContain("/en");
    expect(pages).toContain("/pt/library/types");
    expect(pages).toHaveLength(12);
    expect(new Set(pages).size).toBe(12);
  });
});

describe("which kept page an unreachable address falls back to", () => {
  /** Runs the real function from the worker's text. */
  const source = serviceWorkerSource({
    version: "v",
    pages: [],
    locales: ["pt", "en"],
  });
  const candidates = new Function(
    `const LOCALES = ["pt", "en"]; ${source.slice(source.indexOf("function fallbackCandidates"), source.indexOf("async function networkFirst"))}; return fallbackCandidates;`,
  )() as (pathname: string, lastLocale: string) => string[];

  it("opens the library for the home-screen icon (/library has no language), in her last language first", () => {
    expect(candidates("/library", "en")).toEqual([
      "/en/library",
      "/pt/library",
      "/en/library",
      "/pt/library",
    ]);
    expect(candidates("/library", "")[0]).toBe("/pt/library");
    expect(candidates("/", "pt")[0]).toBe("/pt");
  });

  it("falls back to the library of the same language for a page that was never opened", () => {
    expect(candidates("/en/library/stats", "pt")).toEqual(["/en/library"]);
  });

  it("serves the page kept for any book to a book that was never opened, but not to 'new'", () => {
    expect(candidates("/pt/books/abc123", "")).toEqual([
      "/pt/books/offline",
      "/pt/library",
    ]);
    expect(candidates("/pt/books/new", "")).toEqual(["/pt/library"]);
  });
});

describe("the cover caches (regression: a new cover never loaded in the 3D scene until the page was reloaded)", () => {
  const source = serviceWorkerSource({
    version: "v",
    pages: [],
    locales: ["pt"],
  });
  /** Runs the two pieces of the worker that choose the cover cache. */
  const choose = new Function(
    `${source.slice(source.indexOf("const COVER_CACHES"), source.indexOf("/** Which cover cache"))}
     function coverCacheName(mode) { return mode === "cors" ? COVER_CACHES[0] : COVER_CACHES[1]; }
     return { COVER_CACHES, coverCacheName };`,
  )() as { COVER_CACHES: string[]; coverCacheName: (mode: string) => string };

  it("keeps the pictures asked for with CORS (a 3D texture) apart from the ones for an <img>", () => {
    expect(source).toContain(
      'return mode === "cors" ? COVER_CACHES[0] : COVER_CACHES[1];',
    );
    expect(choose.coverCacheName("cors")).not.toBe(
      choose.coverCacheName("no-cors"),
    );
    expect(source).toContain("caches.open(coverCacheName(request.mode))");
  });

  it("throws away the old cover cache, which mixed the two", () => {
    expect(source).toContain('name.startsWith("cozypages-covers")');
    expect(source).not.toContain("caches.open(COVER_CACHE)");
  });
});

describe("serviceWorkerSource", () => {
  const source = serviceWorkerSource({
    version: "abc123",
    pages: precachePages(["pt"]),
    locales: ["pt"],
  });

  it("is valid JavaScript", () => {
    expect(() => new Function(source)).not.toThrow();
  });

  it("carries the version, so every deploy is a different file", () => {
    expect(source).toContain('const VERSION = "abc123"');
    expect(
      serviceWorkerSource({ version: "def", pages: [], locales: [] }),
    ).not.toBe(
      serviceWorkerSource({ version: "abc123", pages: [], locales: [] }),
    );
  });

  it("never touches the book services, the sign-in helper or POST requests", () => {
    expect(source).toContain('url.pathname.startsWith("/api/")');
    expect(source).toContain('url.pathname.startsWith("/__/")');
    expect(source).toContain('request.method !== "GET"');
  });

  it("waits for her before taking over, and knows the cover sites", () => {
    expect(source).toContain('"SKIP_WAITING"');
    // No automatic skipWaiting on install: a new version waits until she says so.
    expect(source.match(/skipWaiting\(\)/g)).toHaveLength(1);
    for (const host of COVER_HOSTS) expect(source).toContain(host);
  });

  it("finds the code files a page asks for", () => {
    // Run the real function from the worker's text on a sample page.
    const find = new Function(
      `${source.slice(source.indexOf("function codeUrls"), source.indexOf('self.addEventListener("install"'))}; return codeUrls;`,
    )() as (html: string) => string[];
    expect(
      find(
        '<script src="/_next/static/chunks/a.js"></script> x "/_next/static/media/f.woff2" "/_next/static/chunks/a.js"',
      ),
    ).toEqual(["/_next/static/chunks/a.js", "/_next/static/media/f.woff2"]);
  });
});
