import { describe, expect, it } from "vitest";
import { bindingOf, spineLook } from "./spine";

const base = { title: "Dom Casmurro", authors: ["Machado de Assis"] };

describe("spineLook", () => {
  it("gives the same look to the same book every time", () => {
    expect(spineLook(base)).toEqual(spineLook({ ...base }));
  });

  it("makes thickness follow the page count", () => {
    expect(spineLook({ ...base, pageCount: 120 }).thickness).toBe("slim");
    expect(spineLook({ ...base, pageCount: 300 }).thickness).toBe("regular");
    expect(spineLook({ ...base, pageCount: 900 }).thickness).toBe("thick");
  });

  it("still works for a book with no authors and no page count", () => {
    const look = spineLook({ title: "Ulysses", authors: [] });
    expect(["slim", "regular", "thick"]).toContain(look.thickness);
  });

  it("always returns a valid height", () => {
    const look = spineLook(base);
    expect(["short", "regular", "tall"]).toContain(look.height);
  });

  it("uses more than one colour across different titles", () => {
    const colors = new Set(
      ["A", "B", "C", "D", "E", "F", "G", "H"].map(
        (title) => spineLook({ title, authors: [] }).color,
      ),
    );
    expect(colors.size).toBeGreaterThan(1);
  });
});

describe("bindingOf", () => {
  it("gives a book the same binding every time", () => {
    expect(bindingOf(base)).toBe(bindingOf({ ...base }));
  });

  it("makes most books paperbacks and a few hardcovers", () => {
    const bindings = Array.from({ length: 200 }, (_, i) =>
      bindingOf({ title: `Book ${i}`, authors: [] }),
    );
    const paperbacks = bindings.filter((b) => b === "paperback").length;
    expect(paperbacks).toBeGreaterThan(200 * 0.65);
    expect(paperbacks).toBeLessThan(200 * 0.95);
  });
});
