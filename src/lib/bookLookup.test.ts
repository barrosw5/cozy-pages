import { describe, expect, it } from "vitest";
import {
  mergeLookups,
  toHttps,
  yearFrom,
  type LookupResult,
} from "./bookLookup";

describe("yearFrom", () => {
  it("finds the year in the usual date forms", () => {
    expect(yearFrom("2003")).toBe(2003);
    expect(yearFrom("2003-01-01")).toBe(2003);
    expect(yearFrom("March 2003")).toBe(2003);
    expect(yearFrom("1899")).toBe(1899);
  });
  it("gives nothing for no date", () => {
    expect(yearFrom(undefined)).toBeUndefined();
    expect(yearFrom("n.d.")).toBeUndefined();
  });
});

describe("toHttps", () => {
  it("upgrades http only", () => {
    expect(toHttps("http://a.test/x")).toBe("https://a.test/x");
    expect(toHttps("https://a.test/x")).toBe("https://a.test/x");
  });
});

const base: LookupResult = {
  isbn: "9780141439518",
  title: "Pride and Prejudice",
  authors: [],
  covers: [],
};

describe("mergeLookups", () => {
  it("gives null for nothing", () => {
    expect(mergeLookups([])).toBeNull();
  });

  it("keeps the first answer and fills in what it lacked", () => {
    const merged = mergeLookups([
      { ...base, authors: ["Jane Austen"], pageCount: 400 },
      {
        ...base,
        title: "Other title",
        authors: ["Someone"],
        publisher: "Penguin",
        pageCount: 500,
        publishedYear: 2003,
      },
    ]);
    expect(merged).toMatchObject({
      title: "Pride and Prejudice",
      authors: ["Jane Austen"],
      pageCount: 400,
      publisher: "Penguin",
      publishedYear: 2003,
    });
  });

  it("takes the authors from the next answer when the first has none, and keeps every cover once", () => {
    const g = { source: "google" as const, url: "https://g.test/1.jpg" };
    const o = { source: "openlibrary" as const, url: "https://o.test/1.jpg" };
    const merged = mergeLookups([
      { ...base, covers: [g] },
      { ...base, authors: ["Jane Austen"], covers: [o, g] },
    ]);
    expect(merged?.authors).toEqual(["Jane Austen"]);
    expect(merged?.covers).toEqual([g, o]);
  });
});
