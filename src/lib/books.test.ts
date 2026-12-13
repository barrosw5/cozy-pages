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

describe("cover fields", () => {
  it("accepts a cover address and a spine colour", () => {
    expect(
      bookInputSchema.parse({
        title: "Ulysses",
        coverUrl: "https://example.com/c.jpg",
        spineColor: "#2d5a3d",
      }),
    ).toMatchObject({ spineColor: "#2d5a3d" });
  });

  it("rejects a cover that is not a web address and a colour that is not hex", () => {
    expect(() =>
      bookInputSchema.parse({ title: "Ulysses", coverUrl: "not a url" }),
    ).toThrow();
    expect(() =>
      bookInputSchema.parse({ title: "Ulysses", spineColor: "green" }),
    ).toThrow();
  });
});

describe("coverImage", () => {
  const picture = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";

  it("accepts a small picture as a data address", () => {
    expect(
      bookInputSchema.parse({ title: "x", coverImage: picture }),
    ).toMatchObject({
      coverImage: picture,
    });
  });

  it("refuses other addresses, other file types and pictures that are too big", () => {
    for (const coverImage of [
      "https://example.com/a.jpg",
      "data:text/html;base64,PGI+",
      "data:image/svg+xml;base64,PHN2Zz4=",
      `data:image/png;base64,${"A".repeat(200_000)}`,
    ]) {
      expect(() => bookInputSchema.parse({ title: "x", coverImage })).toThrow();
    }
  });

  it("lets a patch remove the picture", () => {
    expect(parseBookPatch({ coverImage: undefined })).toHaveProperty(
      "coverImage",
    );
  });
});

describe("synopsis, rating and position", () => {
  it("accepts them", () => {
    expect(
      bookInputSchema.parse({
        title: "Ulysses",
        synopsis: "A day in Dublin.",
        rating: 5,
        position: 12.5,
      }),
    ).toMatchObject({ rating: 5, position: 12.5 });
  });

  it("rejects a rating that is not a whole number from 1 to 5", () => {
    for (const rating of [0, 6, 2.5]) {
      expect(() => bookInputSchema.parse({ title: "x", rating })).toThrow();
    }
  });

  it("lets a patch remove the rating", () => {
    expect(parseBookPatch({ rating: undefined })).toHaveProperty("rating");
  });
});

describe("genres", () => {
  it("accepts a short list of genres", () => {
    expect(
      bookInputSchema.parse({
        title: "Ulysses",
        genres: ["novel", "classic"],
      }),
    ).toMatchObject({ genres: ["novel", "classic"] });
  });

  it("rejects a genre that is not in the list, and too many genres", () => {
    expect(() =>
      bookInputSchema.parse({ title: "U", genres: ["not a genre"] }),
    ).toThrow();
    expect(() =>
      bookInputSchema.parse({
        title: "U",
        genres: Array.from({ length: 11 }, () => "novel"),
      }),
    ).toThrow();
  });
});

describe("genres saved before the list existed", () => {
  it("still opens a book whose genres are free text, but refuses to save new free text", () => {
    const stored = {
      title: "Old",
      authors: [],
      status: "owned",
      genres: ["Romance", "Clássico"],
      createdAt: 1,
      updatedAt: 1,
    };
    expect(parseBook("a", stored)).toMatchObject({
      genres: ["Romance", "Clássico"],
    });
    expect(() =>
      bookInputSchema.parse({ title: "Old", genres: ["Romance"] }),
    ).toThrow();
  });
});

describe("reading fields", () => {
  it("accepts series, volume, dates, page, review and earlier readings", () => {
    const parsed = bookInputSchema.parse({
      title: "Dune Messiah",
      series: "Dune",
      volume: 2,
      startedAt: "2026-01-05",
      finishedAt: "2026-02-10",
      currentPage: 120,
      review: "Great end.",
      previousReadings: [{ finishedAt: "2020-02-01", rating: 4 }],
    });
    expect(parsed.volume).toBe(2);
    expect(parsed.previousReadings).toEqual([
      { finishedAt: "2020-02-01", rating: 4 },
    ]);
  });

  it("refuses a date that is not a real day, whatever its shape", () => {
    for (const startedAt of [
      "2026-02-30",
      "2026-13-01",
      "5/1/2026",
      "2026-1-5",
      "2026-00",
      "2026-13",
      "2026--05",
      "26",
      "tomorrow",
    ]) {
      expect(bookInputSchema.safeParse({ title: "X", startedAt }).success).toBe(
        false,
      );
    }
    expect(
      bookInputSchema.safeParse({ title: "X", startedAt: "2024-02-29" })
        .success,
    ).toBe(true);
  });

  it("accepts a reading date with only the year, or only the month and the year", () => {
    for (const finishedAt of ["2024", "2024-02", "2024-12"]) {
      expect(
        bookInputSchema.safeParse({ title: "X", finishedAt }).success,
      ).toBe(true);
    }
  });

  it("refuses a volume or a page that is not a whole number of at least 1, and a bad earlier reading", () => {
    for (const bad of [
      { volume: 0 },
      { volume: 1.5 },
      { currentPage: 0 },
      { series: " " },
    ]) {
      expect(bookInputSchema.safeParse({ title: "X", ...bad }).success).toBe(
        false,
      );
    }
    expect(
      bookInputSchema.safeParse({
        title: "X",
        previousReadings: [{ rating: 9 }],
      }).success,
    ).toBe(false);
  });

  it("removes a field of the reading when the patch sets it to undefined", () => {
    expect(parseBookPatch({ finishedAt: undefined })).toHaveProperty(
      "finishedAt",
      undefined,
    );
    expect("finishedAt" in parseBookPatch({ finishedAt: undefined })).toBe(
      true,
    );
  });
});
