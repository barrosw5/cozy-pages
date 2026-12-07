import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  applySheetFilter,
  finishYears,
  listOrder,
  sheetFilterSchema,
} from "./sheetFilter";

const book = (id: string, extra: Partial<Book>): Book => ({
  id,
  title: id,
  authors: [],
  status: "owned",
  createdAt: 1,
  updatedAt: 1,
  ...extra,
});

const books = [
  book("a", { status: "owned" }),
  book("b", { status: "reading" }),
  book("c", { status: "read", finishedAt: "2025-03-01" }),
  book("d", { status: "read", finishedAt: "2026-01-10" }),
  book("e", { status: "wishlist" }),
  book("f", { status: "read" }),
];

const ids = (list: Book[]) => list.map((b) => b.id);

describe("applySheetFilter", () => {
  it("shows every book but the wishlist for all", () => {
    expect(ids(applySheetFilter(books, { kind: "all" }))).toEqual([
      "a",
      "b",
      "c",
      "d",
      "f",
    ]);
  });

  it("filters by status, with TBR meaning owned and not read yet", () => {
    expect(ids(applySheetFilter(books, { kind: "tbr" }))).toEqual(["a"]);
    expect(ids(applySheetFilter(books, { kind: "reading" }))).toEqual(["b"]);
    expect(ids(applySheetFilter(books, { kind: "read" }))).toEqual([
      "c",
      "d",
      "f",
    ]);
    expect(ids(applySheetFilter(books, { kind: "wishlist" }))).toEqual(["e"]);
  });

  it("keeps the books finished in a year, and leaves out a read book with no date", () => {
    expect(ids(applySheetFilter(books, { kind: "year", year: 2026 }))).toEqual([
      "d",
    ]);
    expect(ids(applySheetFilter(books, { kind: "year", year: 2025 }))).toEqual([
      "c",
    ]);
  });
});

describe("finishYears", () => {
  it("lists the years she finished a book in, newest first", () => {
    expect(finishYears(books)).toEqual([2026, 2025]);
  });
});

describe("listOrder", () => {
  it("puts the last finished book first in the lists of read books", () => {
    expect(
      ids(
        listOrder(applySheetFilter(books, { kind: "read" }), { kind: "read" }),
      ),
    ).toEqual(["d", "c", "f"]);
  });

  it("keeps her own order in the other lists", () => {
    expect(ids(listOrder(books, { kind: "all" }))).toEqual(ids(books));
  });
});

describe("sheetFilterSchema", () => {
  it("refuses a kept value that is not a filter (a view saved by an older version)", () => {
    expect(sheetFilterSchema.safeParse("carousel").success).toBe(false);
    expect(sheetFilterSchema.safeParse({ kind: "year" }).success).toBe(false);
    expect(
      sheetFilterSchema.safeParse({ kind: "year", year: 2026 }).success,
    ).toBe(true);
  });
});
