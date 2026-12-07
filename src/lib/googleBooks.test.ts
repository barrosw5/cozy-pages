import { describe, expect, it, vi } from "vitest";
import { lookupGoogleBooks, parseGoogleBooks } from "./googleBooks";

const volume = {
  items: [
    {
      volumeInfo: {
        title: "Pride and Prejudice",
        authors: ["Jane Austen"],
        publisher: "Penguin Classics",
        publishedDate: "2003-12-30",
        pageCount: 435,
        categories: ["Fiction"],
        imageLinks: {
          thumbnail:
            "http://books.google.com/books/content?id=abc&printsec=frontcover&img=1&zoom=1&edge=curl&source=gbs_api",
        },
      },
    },
  ],
};

describe("parseGoogleBooks", () => {
  it("reads the facts and a cleaner, https cover address", () => {
    const result = parseGoogleBooks("9780141439518", volume);
    expect(result).toMatchObject({
      isbn: "9780141439518",
      title: "Pride and Prejudice",
      authors: ["Jane Austen"],
      publisher: "Penguin Classics",
      publishedYear: 2003,
      pageCount: 435,
      genres: ["Fiction"],
    });
    expect(result?.covers).toEqual([
      {
        source: "google",
        url: "https://books.google.com/books/content?id=abc&printsec=frontcover&img=1&zoom=2&source=gbs_api",
      },
    ]);
  });

  it("copes with a volume that has only a title", () => {
    expect(
      parseGoogleBooks("1", { items: [{ volumeInfo: { title: "Bare" } }] }),
    ).toMatchObject({
      title: "Bare",
      authors: [],
      covers: [],
    });
  });

  it("gives null for no volumes, for nonsense and for a volume with a blank title", () => {
    expect(parseGoogleBooks("1", { totalItems: 0 })).toBeNull();
    expect(parseGoogleBooks("1", "nope")).toBeNull();
    expect(
      parseGoogleBooks("1", { items: [{ volumeInfo: { title: "  " } }] }),
    ).toBeNull();
    expect(parseGoogleBooks("1", { items: [{ nothing: true }] })).toBeNull();
  });

  it("ignores a page count that is not a positive whole number", () => {
    const result = parseGoogleBooks("1", {
      items: [{ volumeInfo: { title: "x", pageCount: 0 } }],
    });
    expect(result?.pageCount).toBeUndefined();
  });
});

describe("lookupGoogleBooks", () => {
  it("asks for the ISBN with the key and reads the answer", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json(volume),
    ) as unknown as typeof fetch;
    const result = await lookupGoogleBooks(
      "9780141439518",
      "SECRET",
      fetchImpl,
    );
    expect(result?.title).toBe("Pride and Prejudice");
    const asked = String(
      (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[0],
    );
    expect(asked).toContain("q=isbn%3A9780141439518");
    expect(asked).toContain("key=SECRET");
  });

  it("throws when Google refuses (a key without the Books API, or no quota left)", async () => {
    const fetchImpl = (async () =>
      new Response("{}", { status: 403 })) as typeof fetch;
    await expect(lookupGoogleBooks("1", "k", fetchImpl)).rejects.toThrow("403");
  });
});
