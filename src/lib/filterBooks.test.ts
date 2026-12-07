import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  filterBooks,
  genresOf,
  hasFilters,
  NO_FILTERS,
  normalizeText,
  shelfBooks,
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
          seriesId: null,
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

describe("filterBooks with genre names", () => {
  it("searches a genre by the words the page gives it, not only by its saved key", () => {
    const named: Book[] = [
      {
        id: "x",
        title: "Untitled",
        authors: [],
        status: "owned",
        genres: ["classic"],
        createdAt: 0,
        updatedAt: 0,
      },
    ];
    const names: Record<string, string> = { classic: "Clássico" };
    const query = (q: string) =>
      filterBooks(
        named,
        { query: q, statuses: [], genre: null, seriesId: null },
        (g) => names[g] ?? g,
      ).length;
    expect(query("classico")).toBe(1);
    expect(query("poetry")).toBe(0);
    expect(
      filterBooks(named, {
        query: "classic",
        statuses: [],
        genre: null,
        seriesId: null,
      }),
    ).toHaveLength(1);
  });
});

describe("the wishlist", () => {
  const withWishlist = [
    ...books,
    book("4", "Dom Casmurro", { status: "wishlist", genres: ["Romance"] }),
  ];

  it("stays out of the library while no status is chosen", () => {
    expect(ids(filterBooks(withWishlist, NO_FILTERS))).toEqual(["1", "2", "3"]);
    expect(ids(shelfBooks(withWishlist, NO_FILTERS))).toEqual(["1", "2", "3"]);
    // Not even a search that matches it brings it in.
    expect(
      ids(filterBooks(withWishlist, { ...NO_FILTERS, query: "casmurro" })),
    ).toEqual([]);
  });

  it("shows when its status is chosen, alone or with others", () => {
    expect(
      ids(filterBooks(withWishlist, { ...NO_FILTERS, statuses: ["wishlist"] })),
    ).toEqual(["4"]);
    expect(
      ids(
        filterBooks(withWishlist, {
          ...NO_FILTERS,
          statuses: ["wishlist", "read"],
        }),
      ),
    ).toEqual(["3", "4"]);
  });
});

describe("filtering by series", () => {
  const library = [
    book("1", "Haikyuu!! 1", { seriesId: "sh", volume: 1 }),
    book("2", "Haikyuu!! 2", { seriesId: "sh", volume: 2 }),
    book("3", "Naruto 1", { seriesId: "sn", volume: 1 }),
    book("4", "Standalone"),
  ];

  it("keeps only the books of the series", () => {
    expect(
      ids(filterBooks(library, { ...NO_FILTERS, seriesId: "sh" })),
    ).toEqual(["1", "2"]);
    expect(ids(filterBooks(library, NO_FILTERS))).toEqual(["1", "2", "3", "4"]);
  });

  it("counts as a filter that is on, and combines with the others", () => {
    expect(hasFilters({ ...NO_FILTERS, seriesId: "sh" })).toBe(true);
    expect(
      ids(filterBooks(library, { ...NO_FILTERS, seriesId: "sh", query: "2" })),
    ).toEqual(["2"]);
  });
});
