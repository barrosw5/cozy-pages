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
    expect(pages).toContain("/en/books/new");
    expect(pages).toContain("/en");
    expect(pages).toHaveLength(16);
    expect(new Set(pages).size).toBe(16);
  });
});

describe("serviceWorkerSource", () => {
  const source = serviceWorkerSource({
    version: "abc123",
    pages: precachePages(["pt"]),
  });

  it("is valid JavaScript", () => {
    expect(() => new Function(source)).not.toThrow();
  });

  it("carries the version, so every deploy is a different file", () => {
    expect(source).toContain('const VERSION = "abc123"');
    expect(serviceWorkerSource({ version: "def", pages: [] })).not.toBe(
      serviceWorkerSource({ version: "abc123", pages: [] }),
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
