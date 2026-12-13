import { describe, expect, it } from "vitest";
import {
  booksByGenre,
  genreCatalog,
  genreChoices,
  genreNamer,
  isGenreNameTaken,
  newCustomGenreId,
  parseGenreSetting,
  type GenreSetting,
} from "./genreCatalog";
import { GENRES, isCustomGenreId, type Genre } from "./genres";

const builtinName = (genre: Genre) => `T:${genre}`;

const settings: GenreSetting[] = [
  { id: "lovestory", name: "Romance hot" },
  { id: "cooking", hidden: true },
  { id: "c-zzzzzzzz", name: "Zines" },
  { id: "c-aaaaaaaa", name: "Autoficção" },
];

describe("parseGenreSetting", () => {
  it("reads a renamed or hidden type of the list and a type of her own", () => {
    expect(
      parseGenreSetting("novel", { name: "Romance", updatedAt: 1 }),
    ).toEqual({ id: "novel", name: "Romance" });
    expect(
      parseGenreSetting("cooking", { hidden: true, updatedAt: 1 }),
    ).toEqual({ id: "cooking", hidden: true });
    expect(
      parseGenreSetting("c-12345678", { name: "Zines", updatedAt: 1 }),
    ).toEqual({ id: "c-12345678", name: "Zines" });
  });

  it("refuses an unknown id, a type of her own with no name, and bad data", () => {
    expect(parseGenreSetting("swamp", { updatedAt: 1 })).toBeNull();
    expect(parseGenreSetting("c-12345678", { updatedAt: 1 })).toBeNull();
    expect(parseGenreSetting("novel", { name: "", updatedAt: 1 })).toBeNull();
    expect(
      parseGenreSetting("novel", { hidden: "yes", updatedAt: 1 }),
    ).toBeNull();
    expect(parseGenreSetting("novel", null)).toBeNull();
  });
});

describe("genreCatalog", () => {
  const catalog = genreCatalog(settings, builtinName, "pt");

  it("lists the types of the list in order, then hers by name", () => {
    expect(catalog.map((o) => o.id)).toEqual([
      ...GENRES,
      "c-aaaaaaaa",
      "c-zzzzzzzz",
    ]);
  });

  it("uses her name for a renamed type and the translated one otherwise", () => {
    const lovestory = catalog.find((o) => o.id === "lovestory")!;
    expect(lovestory).toMatchObject({ name: "Romance hot", renamed: true });
    expect(catalog.find((o) => o.id === "novel")).toMatchObject({
      name: "T:novel",
      renamed: false,
      custom: false,
    });
    expect(catalog.find((o) => o.id === "c-aaaaaaaa")).toMatchObject({
      custom: true,
    });
  });

  it("offers every type but the hidden ones", () => {
    const choices = genreChoices(catalog).map((o) => o.id);
    expect(choices).not.toContain("cooking");
    expect(choices).toContain("c-zzzzzzzz");
    expect(choices).toHaveLength(GENRES.length - 1 + 2);
  });
});

describe("genreNamer", () => {
  const nameOf = genreNamer(genreCatalog(settings, builtinName, "pt"));

  it("names the types of the list, hers, and keeps older free text", () => {
    expect(nameOf("lovestory")).toBe("Romance hot");
    expect(nameOf("poetry")).toBe("T:poetry");
    expect(nameOf("c-zzzzzzzz")).toBe("Zines");
    // A hidden type still has its name on the books that have it.
    expect(nameOf("cooking")).toBe("T:cooking");
    expect(nameOf("Policial antigo")).toBe("Policial antigo");
  });

  it("gives nothing for a type she deleted", () => {
    expect(nameOf("c-deleted0")).toBeNull();
  });
});

describe("isGenreNameTaken", () => {
  const catalog = genreCatalog(settings, builtinName, "pt");

  it("finds a name already on her list, ignoring case and accents", () => {
    expect(isGenreNameTaken("romance HOT", catalog)).toBe(true);
    expect(isGenreNameTaken("autoficcao", catalog)).toBe(true);
    expect(isGenreNameTaken("Novo", catalog)).toBe(false);
  });

  it("lets a type keep its own name, and reuse the name of a hidden one", () => {
    expect(isGenreNameTaken("Romance hot", catalog, "lovestory")).toBe(false);
    expect(isGenreNameTaken("T:cooking", catalog)).toBe(false);
  });
});

describe("booksByGenre", () => {
  it("lists the books of each type, once each", () => {
    const found = booksByGenre([
      { id: "a", genres: ["novel", "c-zines000", "novel"] },
      { id: "b", genres: ["c-zines000"] },
      { id: "c" },
    ]);
    expect(found.get("novel")).toEqual(["a"]);
    expect(found.get("c-zines000")).toEqual(["a", "b"]);
    expect(found.get("poetry")).toBeUndefined();
  });
});

describe("newCustomGenreId", () => {
  it("makes an id of her own type from random text", () => {
    const id = newCustomGenreId(() => "3F2A9B1C-0D4E-5F60-AAAA-BBBBBBBBBBBB");
    expect(id).toBe("c-3f2a9b1c0d4e5f60");
    expect(isCustomGenreId(id)).toBe(true);
    expect(isCustomGenreId(newCustomGenreId())).toBe(true);
  });
});
