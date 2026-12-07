import { describe, expect, it } from "vitest";
import { allowedCoverUrl } from "./coverProxy";

describe("allowedCoverUrl", () => {
  it("allows the cover sites over https, and the subdomains of archive.org", () => {
    expect(
      allowedCoverUrl("https://books.google.com/books/content?id=1"),
    ).not.toBeNull();
    expect(
      allowedCoverUrl("https://covers.openlibrary.org/b/id/1-L.jpg"),
    ).not.toBeNull();
    expect(
      allowedCoverUrl("https://ia800000.us.archive.org/x.jpg"),
    ).not.toBeNull();
  });

  it("refuses other sites, http, ports, credentials and nonsense", () => {
    for (const bad of [
      "https://example.com/a.jpg",
      "http://books.google.com/a.jpg",
      "https://books.google.com.evil.test/a.jpg",
      "https://evilbooks.google.com.example/a",
      "https://notarchive.org/a",
      "https://books.google.com:8443/a",
      "https://user:pw@books.google.com/a",
      "file:///etc/passwd",
      "not a url",
      "",
    ]) {
      expect(allowedCoverUrl(bad), bad).toBeNull();
    }
  });
});

import { fetchCover, MAX_COVER_BYTES } from "./coverProxy";

const image = (bytes = 10) =>
  new Response(new Uint8Array(bytes), {
    headers: { "content-type": "image/jpeg" },
  });

describe("fetchCover", () => {
  it("gives the image from an allowed address", async () => {
    const result = await fetchCover(
      "https://covers.openlibrary.org/b/id/1-L.jpg",
      (async () => image()) as typeof fetch,
    );
    expect(result).toMatchObject({ ok: true, contentType: "image/jpeg" });
  });

  it("follows a redirect to another allowed site (Open Library to archive.org)", async () => {
    let calls = 0;
    const fetchImpl = (async () => {
      calls += 1;
      return calls === 1
        ? new Response(null, {
            status: 302,
            headers: { location: "https://archive.org/download/x/y.jpg" },
          })
        : image();
    }) as typeof fetch;
    expect(
      (
        await fetchCover(
          "https://covers.openlibrary.org/b/id/1-L.jpg",
          fetchImpl,
        )
      ).ok,
    ).toBe(true);
  });

  it("refuses a redirect to a site that is not allowed", async () => {
    const fetchImpl = (async () =>
      new Response(null, {
        status: 302,
        headers: { location: "http://169.254.169.254/latest/meta-data" },
      })) as typeof fetch;
    expect(
      await fetchCover(
        "https://covers.openlibrary.org/b/id/1-L.jpg",
        fetchImpl,
      ),
    ).toEqual({
      ok: false,
      reason: "forbidden",
    });
  });

  it("refuses a forbidden address without fetching", async () => {
    const fetchImpl = (async () => {
      throw new Error("must not be called");
    }) as typeof fetch;
    expect(await fetchCover("https://example.com/a.jpg", fetchImpl)).toEqual({
      ok: false,
      reason: "forbidden",
    });
  });

  it("gives the reason when there is no image, it is not an image, or it is too big", async () => {
    const answer = (r: Response) => (async () => r) as typeof fetch;
    const url = "https://books.google.com/x";
    expect(
      await fetchCover(url, answer(new Response("", { status: 404 }))),
    ).toEqual({ ok: false, reason: "not_found" });
    expect(
      await fetchCover(
        url,
        answer(
          new Response("<html>", { headers: { "content-type": "text/html" } }),
        ),
      ),
    ).toEqual({
      ok: false,
      reason: "not_image",
    });
    expect(await fetchCover(url, answer(image(MAX_COVER_BYTES + 1)))).toEqual({
      ok: false,
      reason: "too_big",
    });
  });
});
