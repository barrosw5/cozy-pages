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

describe("findDuplicate with series and editions", () => {
  const haikyuu = [
    book("h1", {
      title: "Haikyuu!!",
      authors: ["古舘春一"],
      series: "Haikyuu!!",
      volume: 1,
      isbn: "9784088704821",
    }),
  ];

  it("does not call another volume of the same series a duplicate", () => {
    expect(
      findDuplicate(haikyuu, {
        title: "Haikyuu!!",
        authors: ["古舘春一"],
        volume: 2,
      }),
    ).toBeUndefined();
  });

  it("does call the same volume a duplicate", () => {
    expect(
      findDuplicate(haikyuu, {
        title: "Haikyuu!!",
        authors: ["古舘春一"],
        volume: 1,
      })?.id,
    ).toBe("h1");
  });

  it("does not call a book with another ISBN (another edition or volume) a duplicate", () => {
    expect(
      findDuplicate(haikyuu, {
        title: "Haikyuu!!",
        authors: ["古舘春一"],
        isbn: "9780141439518",
      }),
    ).toBeUndefined();
  });

  it("still finds the same title and author when the volume or the ISBN is not known on one side", () => {
    expect(
      findDuplicate(haikyuu, { title: "haikyuu!!", authors: ["古舘春一"] })?.id,
    ).toBe("h1");
    expect(
      findDuplicate(haikyuu, {
        title: "Haikyuu!!",
        authors: ["古舘春一"],
        volume: 1,
      })?.id,
    ).toBe("h1");
  });

  it("the same ISBN is the same book, whatever the volume says", () => {
    expect(
      findDuplicate(haikyuu, { isbn: "9784088704821", volume: 9 })?.id,
    ).toBe("h1");
  });
});
