import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  formatRanges,
  parseSeries,
  planSeriesMigration,
  seriesIdFor,
  seriesProgress,
  type Series,
} from "./series";

const book = (id: string, extra: Partial<Book> = {}): Book => ({
  id,
  title: id,
  authors: [],
  status: "owned",
  createdAt: 1,
  updatedAt: 1,
  ...extra,
});
const series = (id: string, extra: Partial<Series> = {}): Series => ({
  id,
  name: id,
  createdAt: 1,
  updatedAt: 1,
  ...extra,
});

describe("seriesIdFor", () => {
  it("gives the same id to the same name, however it is written", () => {
    expect(seriesIdFor("Haikyuu!!")).toBe(seriesIdFor("  haikyuu!!  "));
    expect(seriesIdFor("Eça de Queirós")).toBe(seriesIdFor("eca de queiros"));
    expect(seriesIdFor("Haikyuu  !!")).not.toBe(seriesIdFor("Naruto"));
  });

  it("is short, starts with a letter and holds only hex digits after it", () => {
    expect(seriesIdFor("Haikyuu!!")).toMatch(/^s[0-9a-f]{16}$/);
  });
});

describe("parseSeries", () => {
  it("reads a series and refuses what is not one", () => {
    expect(
      parseSeries("a", {
        name: "Haikyuu!!",
        totalVolumes: 45,
        createdAt: 1,
        updatedAt: 2,
      }),
    ).toMatchObject({ id: "a", name: "Haikyuu!!", totalVolumes: 45 });
    expect(
      parseSeries("a", { name: "", createdAt: 1, updatedAt: 1 }),
    ).toBeNull();
    expect(
      parseSeries("a", {
        name: "X",
        totalVolumes: 0,
        createdAt: 1,
        updatedAt: 1,
      }),
    ).toBeNull();
  });
});

describe("seriesProgress", () => {
  const s = series("h", { totalVolumes: 6 });
  const books = [
    book("1", { seriesId: "h", volume: 1 }),
    book("2", { seriesId: "h", volume: 2 }),
    book("2b", { seriesId: "h", volume: 2 }),
    book("4", { seriesId: "h", volume: 4 }),
    book("5", { seriesId: "h", volume: 5, status: "wishlist" }),
    book("other", { seriesId: "x", volume: 3 }),
    book("nonumber", { seriesId: "h" }),
  ];

  it("lists what she has once each, and what is missing up to the total", () => {
    const p = seriesProgress(s, books);
    expect(p.owned).toEqual([1, 2, 4]);
    // The wishlist volume 5 is wanted, not had.
    expect(p.missing).toEqual([3, 5, 6]);
    expect(p.complete).toBe(false);
  });

  it("is complete only when the total is known and nothing is missing", () => {
    const all = [1, 2, 3].map((n) =>
      book(`v${n}`, { seriesId: "h", volume: n }),
    );
    expect(seriesProgress(series("h", { totalVolumes: 3 }), all).complete).toBe(
      true,
    );
    expect(seriesProgress(series("h"), all).complete).toBe(false);
  });

  it("without a total, only the gaps between her first and last volume are missing", () => {
    const p = seriesProgress(series("h"), [
      book("a", { seriesId: "h", volume: 2 }),
      book("b", { seriesId: "h", volume: 5 }),
    ]);
    expect(p.missing).toEqual([3, 4]);
    expect(p.total).toBeUndefined();
  });

  it("is empty for a series with no books", () => {
    expect(seriesProgress(series("h", { totalVolumes: 2 }), [])).toMatchObject({
      owned: [],
      missing: [1, 2],
    });
  });
});

describe("formatRanges", () => {
  it("joins runs of numbers", () => {
    expect(formatRanges([1, 2, 3, 7, 9, 10])).toBe("1–3, 7, 9–10");
    expect(formatRanges([5])).toBe("5");
    expect(formatRanges([])).toBe("");
  });
});

describe("planSeriesMigration", () => {
  it("links books with a series name to a series, creating the ones that do not exist, once each", () => {
    const plan = planSeriesMigration(
      [
        book("1", { series: "Haikyuu!!", volume: 1 }),
        book("2", { series: " haikyuu!! ", volume: 2 }),
        book("3", { series: "Naruto" }),
        book("4"),
        book("5", { series: "Linked", seriesId: "already" }),
      ],
      [series(seriesIdFor("Naruto"), { name: "Naruto" })],
    );
    expect(plan.create).toEqual([
      { id: seriesIdFor("Haikyuu!!"), name: "Haikyuu!!" },
    ]);
    expect(plan.link).toEqual([
      { bookId: "1", seriesId: seriesIdFor("Haikyuu!!") },
      { bookId: "2", seriesId: seriesIdFor("Haikyuu!!") },
      { bookId: "3", seriesId: seriesIdFor("Naruto") },
    ]);
  });

  it("has nothing to do once everything is linked", () => {
    expect(
      planSeriesMigration([book("1", { seriesId: "x" }), book("2")], []),
    ).toEqual({
      create: [],
      link: [],
    });
  });
});
