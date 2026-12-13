import { describe, expect, it } from "vitest";
import { bookInputSchema } from "./books";
import { demoBooks } from "./demoBooks";
import {
  bookToFormValues,
  EMPTY_BOOK_FORM,
  fillEmpty,
  lookupToFormValues,
  lookupToWishlistBook,
  parseBookForm,
} from "./bookForm";

const filled = { ...EMPTY_BOOK_FORM, title: "Dom Casmurro" };

describe("parseBookForm", () => {
  it("needs only a title", () => {
    const result = parseBookForm(filled);
    expect(result).toMatchObject({
      ok: true,
      value: { title: "Dom Casmurro", authors: [], status: "owned" },
    });
  });

  it("reads numbers, lists and an ISBN typed with hyphens", () => {
    const result = parseBookForm({
      ...filled,
      authors: "Machado de Assis,  Outro ,Machado de Assis",
      year: "1899",
      pages: "256",
      isbn: "978-0-306-40615-7",
      genres: "novel, classic",
      rating: "4",
    });
    expect(result).toMatchObject({
      ok: true,
      value: {
        authors: ["Machado de Assis", "Outro"],
        publishedYear: 1899,
        pageCount: 256,
        isbn: "9780306406157",
        genres: ["novel", "classic"],
        rating: 4,
      },
    });
  });

  it("saves an ISBN-10 as an ISBN-13, and refuses a wrong check digit", () => {
    expect(parseBookForm({ ...filled, isbn: "0-14-143951-3" })).toMatchObject({
      ok: true,
      value: { isbn: "9780141439518" },
    });
    expect(parseBookForm({ ...filled, isbn: "9780141439519" })).toEqual({
      ok: false,
      errors: { isbn: true },
    });
  });

  it("says which fields are wrong", () => {
    const result = parseBookForm({
      ...filled,
      title: " ",
      year: "abc",
      pages: "0",
      isbn: "123",
      rating: "9",
      coverUrl: "not a link",
    });
    expect(result).toEqual({
      ok: false,
      errors: {
        title: true,
        year: true,
        pages: true,
        isbn: true,
        rating: true,
        coverUrl: true,
      },
    });
  });

  it("keeps emptied fields as undefined, so editing removes them", () => {
    const result = parseBookForm({ ...filled, pages: "", rating: "" });
    expect(result.ok && "pageCount" in result.value).toBe(true);
    expect(result.ok && result.value.pageCount).toBeUndefined();
  });
});

describe("bookToFormValues", () => {
  it("round-trips a book through the form", () => {
    const book = demoBooks[0]!;
    const result = parseBookForm(bookToFormValues(book));
    expect(result).toMatchObject({
      ok: true,
      value: {
        title: book.title,
        authors: book.authors,
        publishedYear: book.publishedYear,
        pageCount: book.pageCount,
        rating: book.rating,
        synopsis: book.synopsis,
      },
    });
  });
});

describe("lookupToFormValues and fillEmpty", () => {
  const found = lookupToFormValues({
    isbn: "9780141439518",
    title: "Pride and Prejudice",
    authors: ["Jane Austen", "Other"],
    publishedYear: 2003,
    pageCount: 435,
    genres: ["Fiction", "Biography & Autobiography"],
    covers: [
      {
        source: "openlibrary",
        url: "https://covers.openlibrary.org/b/id/1-L.jpg",
      },
    ],
  });

  it("turns a lookup into form text", () => {
    expect(found).toMatchObject({
      isbn: "9780141439518",
      authors: "Jane Austen, Other",
      year: "2003",
      pages: "435",
      genres: "fiction,biography",
      coverUrl: "https://covers.openlibrary.org/b/id/1-L.jpg",
      publisher: "",
    });
  });

  it("fills the empty fields", () => {
    expect(fillEmpty(EMPTY_BOOK_FORM, found)).toMatchObject({
      title: "Pride and Prejudice",
      pages: "435",
    });
  });

  it("never overwrites what was typed, nor the status or the rating", () => {
    const typed = {
      ...EMPTY_BOOK_FORM,
      title: "My own title",
      pages: "300",
      status: "read",
      rating: "5",
    };
    const result = fillEmpty(typed, {
      ...found,
      status: "wishlist",
      rating: "1",
    });
    expect(result).toMatchObject({
      title: "My own title",
      pages: "300",
      status: "read",
      rating: "5",
      authors: "Jane Austen, Other",
    });
  });

  it("does not blank a field when the lookup has nothing for it", () => {
    const typed = { ...EMPTY_BOOK_FORM, publisher: "Typed" };
    expect(fillEmpty(typed, found).publisher).toBe("Typed");
  });
});

describe("genres in the form", () => {
  it("turns the free text of an older book into the genres of the list, and drops what means none", () => {
    const old = {
      ...demoBooks[0]!,
      genres: ["Romance", "Clássico", "Miscellaneous"],
    };
    expect(bookToFormValues(old).genres).toBe("novel,classic");
  });

  it("refuses a genre that is not in the list", () => {
    expect(
      parseBookForm({ ...EMPTY_BOOK_FORM, title: "x", genres: "novel,swamp" }),
    ).toEqual({
      ok: false,
      errors: { genres: true },
    });
  });
});

describe("lookupToWishlistBook", () => {
  it("makes a wishlist book out of what a search found, leaving out what it did not find", () => {
    expect(
      lookupToWishlistBook({
        isbn: "",
        title: "Dom Casmurro",
        authors: ["Machado de Assis"],
        publishedYear: 1899,
        genres: ["Fiction / Classics"],
        covers: [{ source: "openlibrary", url: "https://c/1.jpg" }],
      }),
    ).toEqual({
      title: "Dom Casmurro",
      authors: ["Machado de Assis"],
      status: "wishlist",
      isbn: undefined,
      publisher: undefined,
      publishedYear: 1899,
      pageCount: undefined,
      genres: ["classic"],
      coverUrl: "https://c/1.jpg",
    });
  });

  it("gives a book the rules accept", () => {
    const input = lookupToWishlistBook({
      isbn: "9780141439518",
      title: "Pride and Prejudice",
      authors: [],
      covers: [],
    });
    expect(bookInputSchema.parse(input).isbn).toBe("9780141439518");
  });
});

describe("reading fields in the form", () => {
  it("round-trips series, volume, dates, page and review", () => {
    const values = {
      ...filled,
      seriesId: "sdune",
      volume: "2",
      startedAt: "2026-01-05",
      finishedAt: "2026-02-10",
      currentPage: "120",
      review: "Great end.",
    };
    const parsed = parseBookForm(values);
    if (!parsed.ok) throw new Error("not valid");
    expect(parsed.value).toMatchObject({
      seriesId: "sdune",
      volume: 2,
      startedAt: "2026-01-05",
      finishedAt: "2026-02-10",
      currentPage: 120,
      review: "Great end.",
    });
    expect(
      bookToFormValues({
        id: "1",
        title: "Dune",
        authors: [],
        status: "reading",
        seriesId: "sdune",
        volume: 2,
        startedAt: "2026-01-05",
        currentPage: 120,
        createdAt: 1,
        updatedAt: 1,
      }),
    ).toMatchObject({
      seriesId: "sdune",
      volume: "2",
      startedAt: "2026-01-05",
      currentPage: "120",
    });
  });

  it("removes a date she cleared when editing", () => {
    const parsed = parseBookForm({ ...filled, startedAt: "" });
    expect(parsed.ok && "startedAt" in parsed.value).toBe(true);
  });

  it("saves a date with only the year or the month, and the same month as the start", () => {
    const parsed = parseBookForm({
      ...filled,
      startedAt: "2026-03-15",
      finishedAt: "2026-03",
    });
    expect(parsed.ok && parsed.value.finishedAt).toBe("2026-03");
    const yearOnly = parseBookForm({
      ...filled,
      startedAt: "",
      finishedAt: "2024",
    });
    expect(yearOnly.ok && yearOnly.value.finishedAt).toBe("2024");
  });

  it("refuses a date with no year, or a day with no month", () => {
    expect(parseBookForm({ ...filled, finishedAt: "-03-" })).toMatchObject({
      ok: false,
      errors: { finishedAt: true },
    });
    expect(parseBookForm({ ...filled, finishedAt: "2026--07" })).toMatchObject({
      ok: false,
      errors: { finishedAt: true },
    });
  });

  it("refuses a reading that ends before it starts, and a volume that is not a number", () => {
    expect(
      parseBookForm({
        ...filled,
        startedAt: "2026-02-10",
        finishedAt: "2026-01-05",
      }),
    ).toEqual({ ok: false, errors: { finishedAt: true } });
    expect(
      parseBookForm({ ...filled, startedAt: "2026-03-15", finishedAt: "2025" }),
    ).toEqual({ ok: false, errors: { finishedAt: true } });
    expect(parseBookForm({ ...filled, volume: "two" })).toMatchObject({
      ok: false,
      errors: { volume: true },
    });
  });
});
