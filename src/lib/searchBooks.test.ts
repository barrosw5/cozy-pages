import { describe, expect, it } from "vitest";
import { isConfidentMatch, searchBooks } from "./searchBooks";

describe("isConfidentMatch", () => {
  const found = { title: "Dom Casmurro", authors: ["Machado de Assis"] };

  it("accepts the same title and author, ignoring accents and capitals", () => {
    expect(
      isConfidentMatch(
        { title: "dom casmurro", author: "Machado de Assis" },
        found,
      ),
    ).toBe(true);
    expect(
      isConfidentMatch(
        { title: "Eça", author: "Eça de Queirós" },
        { title: "EÇA", authors: ["Eca de Queiros"] },
      ),
    ).toBe(true);
  });

  it("accepts a subtitle after her title, and 'Last, First' written the other way round", () => {
    expect(
      isConfidentMatch(
        { title: "Dom Casmurro", author: "Assis, Machado de" },
        { ...found, title: "Dom Casmurro: romance" },
      ),
    ).toBe(true);
  });

  it("refuses another book, another author, or a title that only contains hers", () => {
    expect(isConfidentMatch({ title: "Dom", author: "Machado" }, found)).toBe(
      false,
    );
    expect(
      isConfidentMatch({ title: "Dom Casmurro", author: "Saramago" }, found),
    ).toBe(false);
    expect(
      isConfidentMatch(
        { title: "Casmurro" },
        { ...found, title: "Dom Casmurro" },
      ),
    ).toBe(false);
  });

  it("trusts the title alone when she has no author", () => {
    expect(isConfidentMatch({ title: "Dom Casmurro" }, found)).toBe(true);
  });
});

describe("searchBooks", () => {
  const openLibrary = {
    docs: [
      {
        title: "Dom Casmurro",
        author_name: ["Machado de Assis"],
        cover_i: 42,
        first_publish_year: 1899,
      },
    ],
  };
  const answer = (body: unknown, ok = true) =>
    (async () => ({
      ok,
      status: ok ? 200 : 500,
      json: async () => body,
    })) as unknown as typeof fetch;

  it("finds the cover of a confident match", async () => {
    const result = await searchBooks(
      { title: "Dom Casmurro", author: "Machado de Assis" },
      { fetchImpl: answer(openLibrary) },
    );
    expect(result).toMatchObject({
      title: "Dom Casmurro",
      covers: [{ url: "https://covers.openlibrary.org/b/id/42-L.jpg" }],
    });
  });

  it("says not found when nothing matches, and unavailable when the provider failed", async () => {
    expect(
      await searchBooks(
        { title: "Something else" },
        { fetchImpl: answer(openLibrary) },
      ),
    ).toBe("not_found");
    expect(
      await searchBooks(
        { title: "Dom Casmurro" },
        { fetchImpl: answer({}, false) },
      ),
    ).toBe("unavailable");
  });
});
