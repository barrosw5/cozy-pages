import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  filterBooks,
  genresOf,
  hasFilters,
  NO_FILTERS,
  normalizeText,
} from "./filterBooks";

function book(id: string, title: string, extra: Partial<Book> = {}): Book {
  return {
    id,
    title,
    authors: [],
    status: "owned",
    createdAt: 1,
    updatedAt: 1,
    ...extra,
  };
}

const books = [
  book("1", "Os Maias", {
    authors: ["Eça de Queirós"],
    genres: ["Romance", "Clássico"],
    status: "reading",
  }),
  book("2", "Sapiens", {
    authors: ["Yuval Noah Harari"],
    genres: ["História"],
  }),
  book("3", "Ensaio sobre a Cegueira", {
    authors: ["José Saramago"],
    genres: ["Romance"],
    status: "read",
  }),
];

const ids = (list: Book[]) => list.map((b) => b.id);

describe("normalizeText", () => {
  it("ignores case and accents", () => {
    expect(normalizeText("  EÇA de Queirós ")).toBe("eca de queiros");
  });
});

describe("filterBooks", () => {
  it("keeps everything when nothing is asked", () => {
    expect(filterBooks(books, NO_FILTERS)).toEqual(books);
  });

  it("finds text in the title, the author and the genre, ignoring accents and case", () => {
    expect(ids(filterBooks(books, { ...NO_FILTERS, query: "maias" }))).toEqual([
      "1",
    ]);
    expect(ids(filterBooks(books, { ...NO_FILTERS, query: "ECA" }))).toEqual([
      "1",
    ]);
    expect(
      ids(filterBooks(books, { ...NO_FILTERS, query: "historia" })),
    ).toEqual(["2"]);
  });

  it("needs every word, in any order", () => {
    expect(
      ids(filterBooks(books, { ...NO_FILTERS, query: "saramago cegueira" })),
    ).toEqual(["3"]);
    expect(
      filterBooks(books, { ...NO_FILTERS, query: "saramago maias" }),
    ).toEqual([]);
  });

  it("filters by status, and a status list means any of them", () => {
    expect(
      ids(filterBooks(books, { ...NO_FILTERS, statuses: ["read"] })),
    ).toEqual(["3"]);
    expect(
      ids(filterBooks(books, { ...NO_FILTERS, statuses: ["read", "reading"] })),
    ).toEqual(["1", "3"]);
  });

  it("filters by genre, and a book with no genres never matches one", () => {
    expect(
      ids(filterBooks(books, { ...NO_FILTERS, genre: "Romance" })),
    ).toEqual(["1", "3"]);
    expect(
      filterBooks([book("9", "No genre")], { ...NO_FILTERS, genre: "Romance" }),
    ).toEqual([]);
  });

  it("combines search, status and genre", () => {
    expect(
      ids(
        filterBooks(books, {
          query: "ensaio",
          statuses: ["read"],
          genre: "Romance",
        }),
      ),
    ).toEqual(["3"]);
  });
});

describe("genresOf and hasFilters", () => {
  it("lists each genre once, sorted", () => {
    expect(genresOf(books)).toEqual(["Clássico", "História", "Romance"]);
  });

  it("knows when a filter is on", () => {
    expect(hasFilters(NO_FILTERS)).toBe(false);
    expect(hasFilters({ ...NO_FILTERS, query: " " })).toBe(false);
    expect(hasFilters({ ...NO_FILTERS, genre: "Romance" })).toBe(true);
  });
});
