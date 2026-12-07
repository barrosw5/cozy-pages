import { describe, expect, it, vi } from "vitest";
import {
  lookupCoverFor,
  MAX_CANDIDATES,
  requestCovers,
} from "./coverCandidates";

/** A fake server: each address answers with a status and a body, or throws when it is "offline". */
function server(
  routes: Record<string, { status: number; body?: unknown } | "offline">,
) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const key = Object.keys(routes).find((k) => url.startsWith(k));
    const route = key ? routes[key] : undefined;
    if (route === "offline") throw new TypeError("offline");
    return {
      ok: (route?.status ?? 404) < 300,
      status: route?.status ?? 404,
      json: async () => route?.body ?? {},
    } as Response;
  }) as unknown as typeof fetch & ReturnType<typeof vi.fn>;
}

const book = (title: string, extra: object = {}) => ({
  isbn: "",
  title,
  authors: ["Jane Austen"],
  covers: [],
  ...extra,
});
const cover = (n: number) => ({
  source: "openlibrary",
  url: `https://covers/${n}.jpg`,
});

describe("requestCovers", () => {
  it("with an ISBN, offers every cover of that edition", async () => {
    const fetchImpl = server({
      "/api/books/lookup": {
        status: 200,
        body: {
          result: book("Pride and Prejudice", {
            isbn: "9780141439518",
            covers: [cover(1), cover(2)],
          }),
        },
      },
    });
    const result = await requestCovers(
      { isbn: "9780141439518", title: "x" },
      "t",
      fetchImpl,
    );
    expect(result).toEqual({
      status: "found",
      covers: [
        { url: "https://covers/1.jpg", label: "Pride and Prejudice" },
        { url: "https://covers/2.jpg", label: "Pride and Prejudice" },
      ],
    });
    // It did not need the search by name.
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("without an ISBN (or with one that has no cover), searches by name, the likeliest book first", async () => {
    const fetchImpl = server({
      "/api/books/find": {
        status: 200,
        body: {
          results: [
            book("Pride and Prejudice and Zombies", {
              authors: ["Seth Grahame-Smith"],
              covers: [cover(9)],
            }),
            book("Pride and Prejudice", {
              publishedYear: 1813,
              covers: [cover(1)],
            }),
            book("Pride and Prejudice: a study", { covers: [cover(1)] }),
          ],
        },
      },
    });
    const result = await requestCovers(
      { title: "Pride and Prejudice", author: "Jane Austen" },
      "t",
      fetchImpl,
    );
    expect(result.status).toBe("found");
    if (result.status !== "found") return;
    // The same title and author first; the same picture is not offered twice.
    expect(result.covers.map((c) => c.url)).toEqual([
      "https://covers/1.jpg",
      "https://covers/9.jpg",
    ]);
    expect(result.covers[0]!.label).toContain("1813");
  });

  it("offers at most a handful of covers", async () => {
    const fetchImpl = server({
      "/api/books/find": {
        status: 200,
        body: {
          results: Array.from({ length: 12 }, (_, i) =>
            book(`Book ${i}`, { covers: [cover(i)] }),
          ),
        },
      },
    });
    const result = await requestCovers({ title: "Book" }, "t", fetchImpl);
    expect(result.status === "found" && result.covers).toHaveLength(
      MAX_CANDIDATES,
    );
  });

  it("says none when the providers do not know the book, and why when the search failed", async () => {
    expect(
      await requestCovers(
        { title: "Zzz" },
        "t",
        server({ "/api/books/find": { status: 200, body: { results: [] } } }),
      ),
    ).toEqual({ status: "none" });
    expect(
      await requestCovers(
        { title: "Zzz" },
        "t",
        server({ "/api/books/find": { status: 502 } }),
      ),
    ).toEqual({
      status: "unavailable",
    });
    expect(
      await requestCovers(
        { title: "Zzz" },
        "t",
        server({ "/api/books/find": "offline" }),
      ),
    ).toEqual({
      status: "offline",
    });
    expect(
      await requestCovers(
        { title: "Zzz" },
        "t",
        server({ "/api/books/find": { status: 401 } }),
      ),
    ).toEqual({
      status: "unauthorized",
    });
  });

  it("has nothing to search with when there is no title and no ISBN", async () => {
    expect(await requestCovers({}, "t", server({}))).toEqual({
      status: "none",
    });
  });
});

describe("lookupCoverFor", () => {
  it("uses the ISBN first, and it is always a sure match", async () => {
    const fetchImpl = server({
      "/api/books/lookup": {
        status: 200,
        body: { result: book("X", { covers: [cover(1)] }) },
      },
    });
    const answer = await lookupCoverFor(
      { id: "1", title: "X", isbn: "9780141439518" },
      "t",
      fetchImpl,
    );
    expect(answer).toMatchObject({ status: "found", match: "sure" });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("falls back to the title when the ISBN is not known or has no cover", async () => {
    const fetchImpl = server({
      "/api/books/lookup": { status: 404 },
      "/api/books/search": {
        status: 200,
        body: { result: book("X", { covers: [cover(2)] }), match: "close" },
      },
    });
    const answer = await lookupCoverFor(
      { id: "1", title: "X", author: "A", isbn: "9780141439518" },
      "t",
      fetchImpl,
    );
    expect(answer).toMatchObject({ status: "found", match: "close" });
  });

  it("searches by title when the book has no ISBN", async () => {
    const fetchImpl = server({
      "/api/books/search": {
        status: 200,
        body: { result: book("X", { covers: [cover(3)] }), match: "sure" },
      },
    });
    expect(
      await lookupCoverFor({ id: "1", title: "X" }, "t", fetchImpl),
    ).toMatchObject({ status: "found", match: "sure" });
  });

  it("stops at once when she is offline", async () => {
    const fetchImpl = server({ "/api/books/lookup": "offline" });
    expect(
      await lookupCoverFor(
        { id: "1", title: "X", isbn: "9780141439518" },
        "t",
        fetchImpl,
      ),
    ).toEqual({
      status: "offline",
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});
