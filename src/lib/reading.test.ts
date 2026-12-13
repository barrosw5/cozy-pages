import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  formatDay,
  progressPercent,
  rereadPatch,
  statusChangePatch,
  todayIso,
} from "./reading";

const book = (extra: Partial<Book> = {}): Book => ({
  id: "1",
  title: "Dune",
  authors: [],
  status: "owned",
  createdAt: 1,
  updatedAt: 1,
  ...extra,
});

describe("todayIso", () => {
  it("writes the day on her calendar with two-digit month and day", () => {
    expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(todayIso(new Date(2026, 11, 31, 0, 1))).toBe("2026-12-31");
  });
});

describe("statusChangePatch", () => {
  it("fills in the day she started, only when there is none", () => {
    expect(statusChangePatch(book(), "reading", "2026-12-07")).toEqual({
      status: "reading",
      startedAt: "2026-12-07",
    });
    expect(
      statusChangePatch(
        book({ startedAt: "2026-01-01" }),
        "reading",
        "2026-12-07",
      ),
    ).toEqual({ status: "reading" });
  });

  it("fills in the day she finished, only when there is none", () => {
    expect(statusChangePatch(book(), "read", "2026-12-07")).toEqual({
      status: "read",
      finishedAt: "2026-12-07",
    });
    expect(
      statusChangePatch(
        book({ finishedAt: "2026-02-02" }),
        "read",
        "2026-12-07",
      ),
    ).toEqual({ status: "read" });
  });

  it("changes only the status for the others, and keeps every date", () => {
    expect(
      statusChangePatch(
        book({ finishedAt: "2026-02-02" }),
        "owned",
        "2026-12-07",
      ),
    ).toEqual({
      status: "owned",
    });
    expect(statusChangePatch(book(), "wishlist", "2026-12-07")).toEqual({
      status: "wishlist",
    });
  });
});

describe("rereadPatch", () => {
  it("keeps the last reading with the earlier ones and starts a new one today", () => {
    const patch = rereadPatch(
      book({
        status: "read",
        startedAt: "2025-01-01",
        finishedAt: "2025-01-20",
        rating: 4,
        review: "Good",
        currentPage: 300,
        previousReadings: [{ finishedAt: "2020-05-05" }],
      }),
      "2026-12-07",
    );
    expect(patch).toEqual({
      status: "reading",
      startedAt: "2026-12-07",
      finishedAt: undefined,
      currentPage: undefined,
      rating: undefined,
      review: undefined,
      previousReadings: [
        { finishedAt: "2020-05-05" },
        {
          startedAt: "2025-01-01",
          finishedAt: "2025-01-20",
          rating: 4,
          review: "Good",
        },
      ],
    });
    // The patch can be saved: the keys left undefined remove those fields.
    expect("rating" in patch).toBe(true);
  });

  it("does not keep an empty reading", () => {
    expect(
      rereadPatch(book({ status: "read" }), "2026-12-07").previousReadings,
    ).toBeUndefined();
  });
});

describe("progressPercent", () => {
  it("is a whole percentage, and unknown without a page or a page count", () => {
    expect(progressPercent({ currentPage: 150, pageCount: 300 })).toBe(50);
    expect(progressPercent({ currentPage: 1, pageCount: 1000 })).toBe(1);
    expect(progressPercent({ currentPage: 400, pageCount: 300 })).toBe(100);
    expect(progressPercent({ currentPage: 10 })).toBeNull();
    expect(progressPercent({ pageCount: 300 })).toBeNull();
  });
});

describe("formatDay", () => {
  it("writes the same calendar day in the page's language, whatever the time zone", () => {
    expect(formatDay("2026-02-10", "en")).toBe("Feb 10, 2026");
    expect(formatDay("2026-02-10", "pt")).toMatch(
      /^10 de fev.? de 2026$|^10 fev.? 2026$/,
    );
    expect(formatDay("2026-01-01", "en")).toBe("Jan 1, 2026");
  });

  it("writes a month or a year alone without making up a day", () => {
    expect(formatDay("2026-02", "en")).toBe("Feb 2026");
    expect(formatDay("2026-02", "pt")).toMatch(/fev.*2026/);
    expect(formatDay("2026-02", "pt")).not.toMatch(/\b1\b/);
    expect(formatDay("2026", "en")).toBe("2026");
  });
});
