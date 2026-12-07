import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import { findDuplicate } from "./duplicates";

const book = (id: string, extra: Partial<Book>): Book => ({
  id,
  title: id,
  authors: [],
  status: "owned",
  createdAt: 0,
  updatedAt: 0,
  ...extra,
});

const mine = [
  book("a", {
    title: "Pride and Prejudice",
    authors: ["Jane Austen"],
    isbn: "9780141439518",
  }),
  book("b", { title: "Eça", authors: ["Eça de Queirós"] }),
];

describe("findDuplicate", () => {
  it("finds the same ISBN, even written as ISBN-10", () => {
    expect(findDuplicate(mine, { isbn: "9780141439518" })?.id).toBe("a");
    expect(findDuplicate(mine, { isbn: "0-14-143951-3" })?.id).toBe("a");
  });

  it("finds the same title and first author, ignoring accents and capitals", () => {
    expect(
      findDuplicate(mine, { title: "eca", authors: ["EÇA DE QUEIRÓS"] })?.id,
    ).toBe("b");
  });

  it("does not call two books by different authors with one title a duplicate", () => {
    expect(
      findDuplicate(mine, {
        title: "Pride and Prejudice",
        authors: ["Someone else"],
      }),
    ).toBeUndefined();
  });

  it("finds nothing for a new book or an empty candidate", () => {
    expect(
      findDuplicate(mine, { isbn: "9780306406157", title: "New" }),
    ).toBeUndefined();
    expect(findDuplicate(mine, {})).toBeUndefined();
  });
});
