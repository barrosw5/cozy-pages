// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { coverAddress, coverAddressNow, warmCovers } from "./coverCache";

/** A tiny stand-in for the browser's cache storage. */
function fakeCaches() {
  const data = new Map<string, Response>();
  const store = {
    match: async (url: string) => data.get(url)?.clone(),
    put: async (url: string, response: Response) =>
      void data.set(url, response),
    keys: async () => [...data.keys()].map((url) => new Request(url)),
    delete: async (request: Request | string) =>
      data.delete(typeof request === "string" ? request : request.url),
  };
  return { data, caches: { open: async () => store } };
}

const picture = () =>
  new Response(new Blob(["x"]), { headers: { "content-type": "image/jpeg" } });

let storage: ReturnType<typeof fakeCaches>;
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  storage = fakeCaches();
  fetchMock = vi.fn(async () => picture());
  vi.stubGlobal("caches", storage.caches);
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("coverAddress", () => {
  it("gives back a picture from her device or our own files as it is, with no download", async () => {
    expect(await coverAddress("data:image/jpeg;base64,AAAA")).toBe(
      "data:image/jpeg;base64,AAAA",
    );
    expect(await coverAddress("/sample-covers/1.svg")).toBe(
      "/sample-covers/1.svg",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("downloads a cover once, keeps it, and has it ready for the next time", async () => {
    const url = "https://covers.openlibrary.org/b/id/1-L.jpg";
    const first = await coverAddress(url);
    expect(first).toMatch(/^blob:/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(storage.data.has(url)).toBe(true);
    // The address is known at once from now on (a picture can be drawn on the first frame).
    expect(coverAddressNow(url)).toBe(first);
    expect(await coverAddress(url)).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("reads a cover kept in an earlier visit from the device, with no download", async () => {
    const url = "https://covers.openlibrary.org/b/id/2-L.jpg";
    storage.data.set(url, picture());
    expect(await coverAddress(url)).toMatch(/^blob:/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("asks for the same cover only once when it is wanted twice at the same time", async () => {
    const url = "https://covers.openlibrary.org/b/id/3-L.jpg";
    await Promise.all([coverAddress(url), coverAddress(url)]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("gives back the cover's own address when it cannot be downloaded, and does not ask again", async () => {
    const url = "https://covers.openlibrary.org/b/id/4-L.jpg";
    fetchMock.mockRejectedValue(new TypeError("no permission"));
    expect(await coverAddress(url)).toBe(url);
    expect(await coverAddress(url)).toBe(url);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(storage.data.has(url)).toBe(false);
  });

  it("does not keep what is not a picture (an error page)", async () => {
    const url = "https://covers.openlibrary.org/b/id/5-L.jpg";
    fetchMock.mockResolvedValue(
      new Response("<html>", { headers: { "content-type": "text/html" } }),
    );
    expect(await coverAddress(url)).toBe(url);
    expect(storage.data.has(url)).toBe(false);
  });

  it("still gives the picture where the cache storage is missing", async () => {
    vi.stubGlobal("caches", undefined);
    const url = "https://covers.openlibrary.org/b/id/6-L.jpg";
    expect(await coverAddress(url)).toMatch(/^blob:/);
  });
});

describe("a cover that changes (regression: the new one never loaded until the page was reloaded)", () => {
  it("is downloaded past the browser's own cache, where an <img> may have kept it with no CORS permission", async () => {
    const url = "https://covers.openlibrary.org/b/id/20-L.jpg";
    await coverAddress(url);
    expect(fetchMock).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ mode: "cors", cache: "reload" }),
    );
  });

  it("is tried again after a short while when the first try failed, not left out for the whole visit", async () => {
    vi.useFakeTimers();
    try {
      const url = "https://covers.openlibrary.org/b/id/21-L.jpg";
      fetchMock.mockRejectedValueOnce(new TypeError("a moment"));
      expect(await coverAddress(url)).toBe(url);
      // Right away it is not asked for again...
      expect(await coverAddress(url)).toBe(url);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      // ...but a little later it is, and this time it works.
      vi.advanceTimersByTime(31_000);
      expect(await coverAddress(url)).toMatch(/^blob:/);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("warmCovers", () => {
  it("keeps the covers that are not kept yet and leaves the kept ones alone", async () => {
    const kept = "https://covers.openlibrary.org/b/id/10-L.jpg";
    const fresh = "https://covers.openlibrary.org/b/id/11-L.jpg";
    storage.data.set(kept, picture());
    await warmCovers([kept, fresh, fresh, "/sample-covers/1.svg"]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(storage.data.has(fresh)).toBe(true);
  });

  it("goes on when one cover cannot be downloaded", async () => {
    const bad = "https://covers.openlibrary.org/b/id/12-L.jpg";
    const good = "https://covers.openlibrary.org/b/id/13-L.jpg";
    fetchMock.mockImplementation(async (url: string) => {
      if (url === bad) throw new TypeError("no");
      return picture();
    });
    await warmCovers([bad, good], 1);
    expect(storage.data.has(good)).toBe(true);
  });
});
