import { describe, expect, it } from "vitest";
import { thumbnailUrl } from "./coverSize";

describe("thumbnailUrl", () => {
  it("asks Open Library for the medium picture instead of the large one", () => {
    expect(
      thumbnailUrl("https://covers.openlibrary.org/b/id/15237523-L.jpg"),
    ).toBe("https://covers.openlibrary.org/b/id/15237523-M.jpg");
    expect(
      thumbnailUrl("https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg"),
    ).toBe("https://covers.openlibrary.org/b/isbn/9780141439518-M.jpg");
  });

  it("asks Google Books for the smaller zoom", () => {
    expect(
      thumbnailUrl(
        "https://books.google.com/books/content?id=abc&zoom=2&img=1",
      ),
    ).toBe("https://books.google.com/books/content?id=abc&zoom=1&img=1");
  });

  it("leaves other addresses and data pictures alone", () => {
    for (const url of [
      "https://example.com/cover-L.jpg",
      "data:image/jpeg;base64,AAAA",
      "/sample-covers/1.svg",
    ])
      expect(thumbnailUrl(url)).toBe(url);
  });
});
