import { describe, expect, it } from "vitest";
import {
  backupFileName,
  BACKUP_FORMAT,
  exportBackup,
  exportCsv,
  readBackup,
} from "./backup";
import type { Book } from "./books";
import { parseCsv } from "./csv";
import { planImport, readTable } from "./csvImport";

const book = (id: string, extra: Partial<Book> = {}): Book => ({
  id,
  title: `Book ${id}`,
  authors: ["Ana"],
  status: "owned",
  createdAt: Number(id),
  updatedAt: Number(id),
  ...extra,
});

const books = [
  book("2", {
    title: "Ensaio, sobre a Cegueira",
    authors: ["José Saramago", "Outro"],
    status: "read",
    rating: 5,
    isbn: "9780141439518",
    genres: ["novel", "Clássico", "free text that means nothing"],
    synopsis: "Uma cidade cega.",
    notes: "Line 1\nLine 2",
    coverImage: "data:image/jpeg;base64,AAAA",
    spineColor: "#aabbcc",
    position: 5,
    series: "Dune",
    volume: 2,
    startedAt: "2026-01-05",
    finishedAt: "2026-02-10",
    currentPage: 120,
    review: "Great end.",
    previousReadings: [{ finishedAt: "2020-02-01", rating: 4 }],
  }),
  book("1", { status: "wishlist" }),
];

describe("her list of types in the backup", () => {
  it("travels with its ids, so the books keep their types, and a bad entry is left out", () => {
    const text = exportBackup(
      [],
      0,
      [],
      [
        { id: "c-zines000", name: "Zines" },
        { id: "lovestory", name: "Romance hot" },
        { id: "cooking", hidden: true },
      ],
    );
    const read = readBackup(text);
    expect(read.ok && read.genres).toEqual([
      { id: "c-zines000", name: "Zines" },
      { id: "lovestory", name: "Romance hot" },
      { id: "cooking", hidden: true },
    ]);
    const bad = readBackup(
      JSON.stringify({
        format: BACKUP_FORMAT,
        version: 1,
        books: [],
        genres: [{ id: "c-zines000" }, { id: "swamp", name: "x" }, "oops"],
      }),
    );
    expect(bad.ok && bad.genres).toEqual([]);
  });

  it("is empty for an older file", () => {
    const read = readBackup(
      JSON.stringify({ format: BACKUP_FORMAT, version: 1, books: [] }),
    );
    expect(read.ok && read.genres).toEqual([]);
  });
});

describe("exportBackup and readBackup", () => {
  it("restores every field, in her own order", () => {
    const read = readBackup(exportBackup(books, 0));
    if (!read.ok) throw new Error("not read");
    expect(read.skipped).toEqual([]);
    // Book 1 has no position, so it sorts by when it was added (1) before book 2 (position 5).
    expect(read.books.map((b) => b.title)).toEqual([
      "Book 1",
      "Ensaio, sobre a Cegueira",
    ]);
    const restored = read.books[1]!;
    expect(restored).toMatchObject({
      authors: ["José Saramago", "Outro"],
      status: "read",
      rating: 5,
      isbn: "9780141439518",
      genres: ["novel", "classic"],
      synopsis: "Uma cidade cega.",
      notes: "Line 1\nLine 2",
      coverImage: "data:image/jpeg;base64,AAAA",
      spineColor: "#aabbcc",
      position: 5,
      createdAt: 2,
      series: "Dune",
      volume: 2,
      startedAt: "2026-01-05",
      finishedAt: "2026-02-10",
      currentPage: 120,
      review: "Great end.",
      previousReadings: [{ finishedAt: "2020-02-01", rating: 4 }],
    });
  });

  it("marks the file as a backup of this app", () => {
    expect(JSON.parse(exportBackup([], 0))).toMatchObject({
      format: BACKUP_FORMAT,
      version: 1,
      books: [],
    });
  });

  it("leaves out the books that are not valid and says which", () => {
    const text = JSON.stringify({
      format: BACKUP_FORMAT,
      version: 1,
      books: [
        { title: "Good" },
        { title: "" },
        "nonsense",
        { title: "Bad rating", rating: 9 },
      ],
    });
    const read = readBackup(text);
    if (!read.ok) throw new Error("not read");
    expect(read.books.map((b) => b.title)).toEqual(["Good"]);
    expect(read.skipped).toEqual([2, 3, 4]);
  });

  it("refuses what is not a backup, or is from a newer app", () => {
    expect(readBackup("{oops")).toEqual({ ok: false, reason: "notJson" });
    expect(readBackup('{"books":[]}')).toEqual({
      ok: false,
      reason: "notBackup",
    });
    expect(
      readBackup(`{"format":"${BACKUP_FORMAT}","version":2,"books":[]}`),
    ).toEqual({ ok: false, reason: "newer" });
  });
});

describe("a CSV export imported back", () => {
  it("keeps a reading date with only the year, or only the month and the year", () => {
    const text = exportCsv([
      book("1", { status: "read", startedAt: "2024", finishedAt: "2024-03" }),
    ]);
    const read = readTable(text);
    if (!read.ok) throw new Error(read.reason);
    const [row] = planImport(read.table, read.table.columns, []).rows;
    expect(row?.input).toMatchObject({
      startedAt: "2024",
      finishedAt: "2024-03",
    });
  });
});

describe("exportCsv", () => {
  it("writes a header and one row per book, with a byte order mark", () => {
    const text = exportCsv(books);
    expect(text.startsWith("﻿title,authors,")).toBe(true);
    const rows = parseCsv(text);
    expect(rows).toHaveLength(3);
    expect(rows[2]).toEqual([
      "Ensaio, sobre a Cegueira",
      "José Saramago; Outro",
      "9780141439518",
      "",
      "",
      "",
      "read",
      "5",
      "novel; classic",
      "Uma cidade cega.",
      "Line 1\nLine 2",
      "",
      "Dune",
      "2",
      "2026-01-05",
      "2026-02-10",
      "120",
      "Great end.",
    ]);
  });

  it("does not put the picture of a device cover in the spreadsheet", () => {
    expect(exportCsv(books)).not.toContain("base64");
  });
});

describe("backupFileName", () => {
  it("names the file after the day", () => {
    expect(backupFileName("json", Date.UTC(2026, 11, 7, 12))).toBe(
      "cozypages-2026-12-07.json",
    );
  });
});

describe("series in a backup", () => {
  const series = [
    {
      id: "sh",
      name: "Haikyuu!!",
      totalVolumes: 45,
      createdAt: 1,
      updatedAt: 1,
    },
  ];
  const linked = [
    book("1", { seriesId: "sh", volume: 2 }),
    book("2", { series: "Old text", volume: 1 }),
  ];

  it("writes the series by name (the id belongs to this library), with their totals", () => {
    const parsed = JSON.parse(exportBackup(linked, 0, series));
    expect(parsed.series).toEqual([{ name: "Haikyuu!!", totalVolumes: 45 }]);
    expect(parsed.books.map((b: { series?: string }) => b.series)).toEqual([
      "Haikyuu!!",
      "Old text",
    ]);
    expect(parsed.books[0]).not.toHaveProperty("seriesId");
  });

  it("restores the series and the books' series names", () => {
    const read = readBackup(exportBackup(linked, 0, series));
    if (!read.ok) throw new Error("not read");
    expect(read.series).toEqual([{ name: "Haikyuu!!", totalVolumes: 45 }]);
    expect(read.books.map((b) => b.series)).toEqual(["Haikyuu!!", "Old text"]);
  });

  it("reads a backup that has no series (older ones)", () => {
    const text = JSON.stringify({
      format: BACKUP_FORMAT,
      version: 1,
      books: [{ title: "A" }],
    });
    const read = readBackup(text);
    expect(read.ok && read.series).toEqual([]);
  });

  it("puts the series name in the CSV", () => {
    const rows = parseCsv(exportCsv(linked, series));
    expect(rows[1]?.[rows[0]!.indexOf("series")]).toBe("Haikyuu!!");
  });
});
