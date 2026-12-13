import { describe, expect, it } from "vitest";
import {
  changeDatePart,
  isDateBefore,
  daysInMonth,
  joinDate,
  splitDate,
  yearChoices,
} from "./dateParts";

describe("daysInMonth", () => {
  it("knows the months and leap years, and assumes a leap year with no year", () => {
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2100, 2)).toBe(28);
    expect(daysInMonth(undefined, 2)).toBe(29);
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(daysInMonth(2026, 12)).toBe(31);
  });
});

describe("splitDate and joinDate", () => {
  it("go both ways, also for a date that is not finished", () => {
    expect(splitDate("2026-03-07")).toEqual({
      year: "2026",
      month: "03",
      day: "07",
    });
    expect(splitDate("2026--")).toEqual({ year: "2026", month: "", day: "" });
    expect(splitDate("")).toEqual({ year: "", month: "", day: "" });
    expect(joinDate({ year: "2026", month: "3", day: "7" })).toBe("2026-03-07");
    expect(joinDate({ year: "2026", month: "", day: "" })).toBe("2026");
    expect(joinDate({ year: "2026", month: "3", day: "" })).toBe("2026-03");
    expect(splitDate("2026-03")).toEqual({
      year: "2026",
      month: "03",
      day: "",
    });
    expect(splitDate("2026")).toEqual({ year: "2026", month: "", day: "" });
    // Not a date yet: a day with no month, or no year.
    expect(joinDate({ year: "2026", month: "", day: "7" })).toBe("2026--07");
    expect(joinDate({ year: "", month: "3", day: "" })).toBe("-03-");
    expect(joinDate({ year: "", month: "", day: "" })).toBe("");
  });
});

describe("changeDatePart", () => {
  it("builds a date one part at a time", () => {
    let value = "";
    value = changeDatePart(value, "year", "2026");
    expect(value).toBe("2026");
    value = changeDatePart(value, "month", "2");
    expect(value).toBe("2026-02");
    value = changeDatePart(value, "day", "10");
    expect(value).toBe("2026-02-10");
  });

  it("moves the day to the last day of a shorter month", () => {
    expect(changeDatePart("2026-01-31", "month", "2")).toBe("2026-02-28");
    expect(changeDatePart("2024-03-31", "month", "4")).toBe("2024-04-30");
    expect(changeDatePart("2024-02-29", "year", "2025")).toBe("2025-02-28");
  });

  it("clears a part, and the whole date when nothing is left", () => {
    expect(changeDatePart("2026-02-10", "day", "")).toBe("2026-02");
    expect(changeDatePart("2026-02", "month", "")).toBe("2026");
    expect(changeDatePart("--10", "day", "")).toBe("");
  });
});

describe("isDateBefore", () => {
  it("compares at the precision both dates have", () => {
    expect(isDateBefore("2026-03", "2026-03-15")).toBe(false);
    expect(isDateBefore("2026-03-15", "2026-03")).toBe(false);
    expect(isDateBefore("2025", "2026-03-15")).toBe(true);
    expect(isDateBefore("2026-02-28", "2026-03")).toBe(true);
    expect(isDateBefore("2026-03-02", "2026-03-01")).toBe(false);
    expect(isDateBefore("2026-03-01", "2026-03-02")).toBe(true);
  });
});

describe("yearChoices", () => {
  it("starts next year and goes back a hundred years", () => {
    const years = yearChoices(new Date(2026, 5, 1));
    expect(years[0]).toBe(2027);
    expect(years.at(-1)).toBe(1927);
    expect(years).toHaveLength(101);
  });
});
