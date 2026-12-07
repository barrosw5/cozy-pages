import { describe, expect, it } from "vitest";
import { editDistance } from "./coverMatch";
import { matchQuality, searchBooks } from "./searchBooks";

describe("matchQuality: sure", () => {
  const found = { title: "Dom Casmurro", authors: ["Machado de Assis"] };

  it("is the same title and author, ignoring accents and capitals", () => {
    expect(
      matchQuality(
        { title: "dom casmurro", author: "Machado de Assis" },
        found,
      ),
    ).toBe("sure");
    expect(
      matchQuality(
        { title: "Eça", author: "Eça de Queirós" },
        { title: "EÇA", authors: ["Eca de Queiros"] },
      ),
    ).toBe("sure");
  });

  it("accepts a subtitle after her title, and the author written the other way round", () => {
    expect(
      matchQuality(
        { title: "Dom Casmurro", author: "Assis, Machado de" },
        { ...found, title: "Dom Casmurro: romance" },
      ),
    ).toBe("sure");
  });

  it("trusts the title alone when she has no author", () => {
    expect(matchQuality({ title: "Dom Casmurro" }, found)).toBe("sure");
  });
});

describe("matchQuality: close", () => {
  const maias = { title: "Os Maias", authors: ["Eça de Queirós"] };

  it("takes a title with a word more or less, when the author is the same", () => {
    expect(
      matchQuality({ title: "Maias", author: "Eça de Queiroz" }, maias),
    ).toBeNull();
    // "Queiroz" is not "Queirós": the author must really be the same.
    expect(
      matchQuality({ title: "Maias", author: "Eça de Queirós" }, maias),
    ).toBe("close");
  });

  it("takes a typo in a long word", () => {
    expect(
      matchQuality(
        { title: "Orgulho e Perconceito", author: "Jane Austen" },
        { title: "Orgulho e Preconceito", authors: ["Jane Austen"] },
      ),
    ).toBe("close");
  });

  it("takes a book of a series when the title is the series name", () => {
    expect(
      matchQuality(
        { title: "Dune", author: "Frank Herbert" },
        { title: "Dune Messiah", authors: ["Frank Herbert"] },
      ),
    ).toBe("close");
  });

  it("never takes a similar title without the same author (and not at all without an author)", () => {
    expect(
      matchQuality({ title: "Maias", author: "Saramago" }, maias),
    ).toBeNull();
    expect(matchQuality({ title: "Maias" }, maias)).toBeNull();
  });
});

describe("matchQuality: no", () => {
  const found = { title: "Dom Casmurro", authors: ["Machado de Assis"] };

  it("refuses another book, another author, or a title that is only a part of hers", () => {
    expect(
      matchQuality({ title: "Dom Casmurro", author: "Saramago" }, found),
    ).toBeNull();
    expect(
      matchQuality(
        { title: "Casmurro", author: "Machado" },
        { ...found, title: "Dom" },
      ),
    ).toBeNull();
  });

  it("does not mix a title with a longer word that only starts with it ('Dune' is not 'Dunes')", () => {
    expect(
      matchQuality(
        { title: "Dune", author: "Frank Herbert" },
        { title: "Dunes", authors: ["Frank Herbert"] },
      ),
    ).not.toBe("sure");
    expect(
      matchQuality(
        { title: "Sapiens" },
        { title: "Sapienss of the sea", authors: [] },
      ),
    ).toBeNull();
  });

  it("a title that is only a part of hers, with the same author, is at most close (she confirms it)", () => {
    expect(matchQuality({ title: "Dom", author: "Machado" }, found)).toBe(
      "close",
    );
  });

  it("gives null for an empty title", () => {
    expect(matchQuality({ title: "  " }, found)).toBeNull();
  });
});

describe("editDistance", () => {
  it("counts the letters that differ", () => {
    expect(editDistance("preconceito", "perconceito")).toBe(2);
    expect(editDistance("abc", "abc")).toBe(0);
    expect(editDistance("abc", "abd")).toBe(1);
    expect(editDistance("", "abc")).toBe(3);
  });
});

describe("searchBooks", () => {
  const openLibrary = (docs: object[]) =>
    (async () => ({
      ok: true,
      status: 200,
      json: async () => ({ docs }),
    })) as unknown as typeof fetch;
  const doc = (title: string, author: string) => ({
    title,
    author_name: [author],
    cover_i: 42,
    first_publish_year: 1899,
  });

  it("finds the cover of a sure match", async () => {
    const found = await searchBooks(
      { title: "Dom Casmurro", author: "Machado de Assis" },
      { fetchImpl: openLibrary([doc("Dom Casmurro", "Machado de Assis")]) },
    );
    expect(found).toMatchObject({
      match: "sure",
      result: {
        title: "Dom Casmurro",
        covers: [{ url: "https://covers.openlibrary.org/b/id/42-L.jpg" }],
      },
    });
  });

  it("prefers a sure match to a close one that came first", () => {
    return searchBooks(
      { title: "Dune", author: "Frank Herbert" },
      {
        fetchImpl: openLibrary([
          doc("Dune Messiah", "Frank Herbert"),
          doc("Dune", "Frank Herbert"),
        ]),
      },
    ).then((found) =>
      expect(found).toMatchObject({ match: "sure", result: { title: "Dune" } }),
    );
  });

  it("gives a close match as close, so she can confirm it", async () => {
    const found = await searchBooks(
      { title: "Maias", author: "Eça de Queirós" },
      { fetchImpl: openLibrary([doc("Os Maias", "Eça de Queirós")]) },
    );
    expect(found).toMatchObject({
      match: "close",
      result: { title: "Os Maias" },
    });
  });

  it("says not found when nothing matches, and unavailable when the provider failed", async () => {
    expect(
      await searchBooks(
        { title: "Something else" },
        { fetchImpl: openLibrary([doc("Dom Casmurro", "X")]) },
      ),
    ).toBe("not_found");
    expect(
      await searchBooks(
        { title: "Dom Casmurro" },
        {
          fetchImpl: (async () => ({
            ok: false,
            status: 500,
            json: async () => ({}),
          })) as unknown as typeof fetch,
        },
      ),
    ).toBe("unavailable");
  });
});
