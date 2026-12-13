import { describe, expect, it } from "vitest";
import { GENRES, genreFor, genresFor, isGenre } from "./genres";
import en from "../i18n/messages/en.json";
import pt from "../i18n/messages/pt.json";

describe("the list of genres", () => {
  it("has a name in both languages for every genre, and nothing else", () => {
    expect(Object.keys(en.Genres).sort()).toEqual([...GENRES].sort());
    expect(Object.keys(pt.Genres).sort()).toEqual([...GENRES].sort());
  });

  it("knows which texts are genres of the list", () => {
    expect(isGenre("novel")).toBe(true);
    expect(isGenre("Romance")).toBe(false);
  });
});

describe("genreFor", () => {
  it("keeps a genre of the list as it is", () => {
    expect(genreFor("poetry")).toBe("poetry");
  });

  it("reads Google Books categories", () => {
    expect(genreFor("Fiction / Romance / General")).toBe("novel");
    expect(genreFor("Fiction / Science Fiction / General")).toBe("scifi");
    expect(genreFor("Fiction / Dystopian")).toBe("dystopia");
    expect(genreFor("Distopia")).toBe("dystopia");
    expect(genreFor("Juvenile Fiction")).toBe("children");
    expect(genreFor("Biography & Autobiography")).toBe("biography");
    expect(genreFor("History")).toBe("history");
    expect(genreFor("Fiction")).toBe("fiction");
    expect(genreFor("Cooking")).toBe("cooking");
  });

  it("reads the free text saved before the list existed, in Portuguese too", () => {
    expect(genreFor("Romance")).toBe("novel");
    expect(genreFor("Clássico")).toBe("classic");
    expect(genreFor("Poesia")).toBe("poetry");
    expect(genreFor("Ensaio")).toBe("essay");
    expect(genreFor("Ficção")).toBe("fiction");
    expect(genreFor("História")).toBe("history");
  });

  it("gives null for text that means no genre", () => {
    expect(genreFor("Miscellaneous")).toBeNull();
    expect(genreFor("")).toBeNull();
  });
});

describe("genreFor, plain and hot romance", () => {
  it("keeps plain romance apart from hot romance (a lookup never tags a romance as hot by itself)", () => {
    expect(genreFor("Fiction / Romance / Contemporary")).toBe("novel");
    expect(genreFor("Romance amoroso")).toBe("novel");
    expect(genreFor("Fiction / Romance / Erotica")).toBe("lovestory");
    expect(genreFor("Romance hot")).toBe("lovestory");
    expect(genreFor("Spicy romance")).toBe("lovestory");
    expect(genreFor("Photography")).toBe("art");
  });
});

describe("genresFor", () => {
  it("gives each genre once and at most three", () => {
    expect(genresFor(["Fiction", "Fiction / Classics", "Fiction"])).toEqual([
      "fiction",
      "classic",
    ]);
    expect(
      genresFor(["Poetry", "Drama", "History", "Cooking", "Travel"]),
    ).toHaveLength(3);
    expect(genresFor(["Unknown"])).toEqual([]);
  });
});

describe("genreFor, Portuguese juvenile", () => {
  it("tells Juvenil (young adult) from Juvenile Fiction (children)", () => {
    expect(genreFor("Juvenil")).toBe("youngAdult");
    expect(genreFor("Young Adult Fiction")).toBe("youngAdult");
    expect(genreFor("Juvenile Fiction")).toBe("children");
  });
});

describe("genres as a Portuguese reading log writes them", () => {
  it("knows the ones a spreadsheet is likely to have", () => {
    const expected: Record<string, string> = {
      Policial: "mystery",
      Infantojuvenil: "youngAdult",
      "Romance Hot": "lovestory",
      Triler: "thriller",
      Distopia: "dystopia",
      Biografia: "biography",
      Clássico: "classic",
      Drama: "drama",
      Ficção: "fiction",
    };
    for (const [text, genre] of Object.entries(expected)) {
      expect(genreFor(text)).toBe(genre);
    }
  });
});
