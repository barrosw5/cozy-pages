import { describe, expect, it } from "vitest";
import { demoBooks } from "./demoBooks";
import { bookToFormValues, EMPTY_BOOK_FORM, parseBookForm } from "./bookForm";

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
      genres: "Romance, Clássico",
      rating: "4",
    });
    expect(result).toMatchObject({
      ok: true,
      value: {
        authors: ["Machado de Assis", "Outro"],
        publishedYear: 1899,
        pageCount: 256,
        isbn: "9780306406157",
        genres: ["Romance", "Clássico"],
        rating: 4,
      },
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
