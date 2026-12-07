import { describe, expect, it } from "vitest";
import { lookupOpenLibrary, parseOpenLibrary } from "./openLibrary";

const answer = {
  "ISBN:9780141439518": {
    title: "Pride and Prejudice",
    authors: [{ name: "Jane Austen", url: "x" }],
    publishers: [{ name: "Penguin Books" }],
    publish_date: "March 2003",
    number_of_pages: 435,
    cover: { large: "https://covers.openlibrary.org/b/id/1-L.jpg" },
  },
};

describe("parseOpenLibrary", () => {
  it("reads the facts and the cover", () => {
    expect(parseOpenLibrary("9780141439518", answer)).toEqual({
      isbn: "9780141439518",
      title: "Pride and Prejudice",
      authors: ["Jane Austen"],
      publisher: "Penguin Books",
      publishedYear: 2003,
      pageCount: 435,
      covers: [
        {
          source: "openlibrary",
          url: "https://covers.openlibrary.org/b/id/1-L.jpg",
        },
      ],
    });
  });

  it("gives null for an empty answer, a different ISBN or nonsense", () => {
    expect(parseOpenLibrary("9780141439518", {})).toBeNull();
    expect(parseOpenLibrary("9780000000002", answer)).toBeNull();
    expect(parseOpenLibrary("1", 42)).toBeNull();
  });
});

describe("lookupOpenLibrary", () => {
  it("reads the answer", async () => {
    const fetchImpl = (async () => Response.json(answer)) as typeof fetch;
    expect((await lookupOpenLibrary("9780141439518", fetchImpl))?.title).toBe(
      "Pride and Prejudice",
    );
  });

  it("throws when Open Library fails", async () => {
    const fetchImpl = (async () =>
      new Response("", { status: 500 })) as typeof fetch;
    await expect(lookupOpenLibrary("9780141439518", fetchImpl)).rejects.toThrow(
      "500",
    );
  });
});
