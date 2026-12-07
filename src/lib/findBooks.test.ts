import { describe, expect, it } from "vitest";
import type { LookupResult } from "./bookLookup";
import { findBooks, mergeResults } from "./findBooks";
import { requestFind } from "./lookupClient";
import { parseGoogleSearch } from "./googleBooks";
import { parseOpenLibrarySearch } from "./openLibrary";

const result = (extra: Partial<LookupResult> = {}): LookupResult => ({
  isbn: "",
  title: "Dom Casmurro",
  authors: ["Machado de Assis"],
  covers: [],
  ...extra,
});

describe("parsing the providers' searches", () => {
  it("takes the first valid ISBN of a Google volume, in the ISBN-13 form", () => {
    const [book] = parseGoogleSearch({
      items: [
        {
          volumeInfo: {
            title: "Pride and Prejudice",
            industryIdentifiers: [
              { type: "OTHER", identifier: "PKEY:123" },
              { type: "ISBN_10", identifier: "0141439513" },
            ],
          },
        },
      ],
    });
    expect(book?.isbn).toBe("9780141439518");
  });

  it("leaves the ISBN empty when a volume lists none that is valid", () => {
    const [book] = parseGoogleSearch({
      items: [
        {
          volumeInfo: {
            title: "X",
            industryIdentifiers: [
              { type: "ISBN_13", identifier: "1234567890123" },
            ],
          },
        },
      ],
    });
    expect(book?.isbn).toBe("");
  });

  it("takes the first valid ISBN of an Open Library entry out of its many editions", () => {
    const [book] = parseOpenLibrarySearch({
      docs: [
        { title: "Pride and Prejudice", isbn: ["bad", "0141439513", "x"] },
      ],
    });
    expect(book?.isbn).toBe("9780141439518");
  });
});

describe("mergeResults", () => {
  it("drops repeats of a book (same ISBN, or same title and author) and fills what the first lacked", () => {
    const merged = mergeResults([
      [result({ isbn: "", covers: [] })],
      [
        result({
          isbn: "9780141439518",
          title: "dom casmurro",
          covers: [{ source: "openlibrary", url: "https://c/1.jpg" }],
        }),
        result({ title: "Other", authors: [], isbn: "9780141439518" }),
      ],
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({
      title: "Dom Casmurro",
      isbn: "9780141439518",
      covers: [{ url: "https://c/1.jpg" }],
    });
  });

  it("keeps at most the asked number", () => {
    const many = Array.from({ length: 12 }, (_, i) =>
      result({ title: `T${i}` }),
    );
    expect(mergeResults([many], 8)).toHaveLength(8);
  });
});

describe("findBooks", () => {
  const answer = (body: unknown, ok = true) =>
    (async () => ({
      ok,
      status: ok ? 200 : 500,
      json: async () => body,
    })) as unknown as typeof fetch;

  it("gives the candidates", async () => {
    const outcome = await findBooks("dom", {
      fetchImpl: answer({
        docs: [{ title: "Dom Casmurro", author_name: ["Machado"] }],
      }),
    });
    expect(outcome).toMatchObject({
      status: "found",
      results: [{ title: "Dom Casmurro" }],
    });
  });

  it("gives an empty list when nothing matches, and unavailable when the provider failed", async () => {
    expect(await findBooks("zzz", { fetchImpl: answer({ docs: [] }) })).toEqual(
      {
        status: "found",
        results: [],
      },
    );
    expect(await findBooks("zzz", { fetchImpl: answer({}, false) })).toEqual({
      status: "unavailable",
    });
  });
});

describe("requestFind", () => {
  const reply = (status: number, body: unknown = {}) =>
    (async () => ({
      ok: status < 300,
      status,
      json: async () => body,
    })) as unknown as typeof fetch;

  it("reads the candidates, and each way it can fail", async () => {
    expect(
      await requestFind("dom", "t", reply(200, { results: [result()] })),
    ).toMatchObject({ status: "found", results: [{ title: "Dom Casmurro" }] });
    expect(await requestFind("d", "t", reply(400))).toEqual({
      status: "invalid_query",
    });
    expect(await requestFind("dom", "t", reply(401))).toEqual({
      status: "unauthorized",
    });
    expect(await requestFind("dom", "t", reply(502))).toEqual({
      status: "unavailable",
    });
    expect(
      await requestFind("dom", "t", (async () => {
        throw new TypeError("offline");
      }) as unknown as typeof fetch),
    ).toEqual({ status: "offline" });
  });
});
