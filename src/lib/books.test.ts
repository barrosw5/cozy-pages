import { describe, expect, it } from "vitest";
import {
  bookInputSchema,
  parseBook,
  parseBookPatch,
  toNewStoredBook,
} from "./books";

const stored = {
  title: "Dom Casmurro",
  authors: ["Machado de Assis"],
  status: "read",
  createdAt: 1000,
  updatedAt: 2000,
};

describe("bookInputSchema", () => {
  it("accepts a book with only a title, and fills the defaults", () => {
    expect(bookInputSchema.parse({ title: "Ulysses" })).toEqual({
      title: "Ulysses",
      authors: [],
      status: "owned",
    });
  });

  it("trims the title", () => {
    expect(bookInputSchema.parse({ title: "  Ulysses " }).title).toBe(
      "Ulysses",
    );
  });

  it("rejects an empty or blank title", () => {
    expect(bookInputSchema.safeParse({ title: "" }).success).toBe(false);
    expect(bookInputSchema.safeParse({ title: "   " }).success).toBe(false);
    expect(bookInputSchema.safeParse({}).success).toBe(false);
  });

  it("rejects an unknown status", () => {
    expect(
      bookInputSchema.safeParse({ title: "A", status: "lost" }).success,
    ).toBe(false);
  });

  it("accepts the four statuses", () => {
    for (const status of ["wishlist", "owned", "reading", "read"]) {
      expect(bookInputSchema.safeParse({ title: "A", status }).success).toBe(
        true,
      );
    }
  });

  it("checks the ISBN shape", () => {
    expect(
      bookInputSchema.safeParse({ title: "A", isbn: "9780306406157" }).success,
    ).toBe(true);
    expect(
      bookInputSchema.safeParse({ title: "A", isbn: "080442957X" }).success,
    ).toBe(true);
    expect(bookInputSchema.safeParse({ title: "A", isbn: "123" }).success).toBe(
      false,
    );
    expect(
      bookInputSchema.safeParse({ title: "A", isbn: "978-0-306-40615-7" })
        .success,
    ).toBe(false);
  });

  it("rejects a page count that is not a positive whole number", () => {
    expect(
      bookInputSchema.safeParse({ title: "A", pageCount: 0 }).success,
    ).toBe(false);
    expect(
      bookInputSchema.safeParse({ title: "A", pageCount: 1.5 }).success,
    ).toBe(false);
  });
});

describe("parseBook", () => {
  it("adds the id to a valid document", () => {
    expect(parseBook("abc", stored)).toEqual({ ...stored, id: "abc" });
  });

  it("returns null for a damaged document", () => {
    expect(parseBook("abc", { ...stored, status: "lost" })).toBeNull();
    expect(parseBook("abc", { title: "No dates" })).toBeNull();
    expect(parseBook("abc", null)).toBeNull();
    expect(parseBook("abc", "text")).toBeNull();
  });

  it("ignores an id stored inside the document", () => {
    expect(parseBook("real", { ...stored, id: "fake" })?.id).toBe("real");
  });
});

describe("toNewStoredBook", () => {
  it("sets both timestamps and leaves out missing fields", () => {
    const book = toNewStoredBook({ title: "A" }, 5);
    expect(book).toEqual({
      title: "A",
      authors: [],
      status: "owned",
      createdAt: 5,
      updatedAt: 5,
    });
    expect("isbn" in book).toBe(false);
  });

  it("throws when there is no title", () => {
    expect(() => toNewStoredBook({ title: "" }, 5)).toThrow();
  });
});

describe("parseBookPatch", () => {
  it("does not add defaults to a patch", () => {
    expect(parseBookPatch({ title: "B" })).toEqual({ title: "B" });
  });

  it("keeps a field set to undefined, so it can be removed", () => {
    const patch = parseBookPatch({ isbn: undefined });
    expect("isbn" in patch).toBe(true);
  });

  it("ignores unknown fields", () => {
    expect(parseBookPatch({ title: "B", hacker: 1 } as never)).toEqual({
      title: "B",
    });
  });

  it("rejects an invalid field", () => {
    expect(() => parseBookPatch({ title: "" })).toThrow();
  });
});
