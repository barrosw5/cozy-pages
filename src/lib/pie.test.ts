import { describe, expect, it } from "vitest";
import { pieSlices } from "./pie";

describe("pieSlices", () => {
  it("gives each value a share of the whole, in order", () => {
    const slices = pieSlices([2, 1, 1], 10);
    expect(slices.map((slice) => slice.share)).toEqual([0.5, 0.25, 0.25]);
    expect(slices.map((slice) => slice.value)).toEqual([2, 1, 1]);
  });

  it("starts at the top and goes clockwise", () => {
    const [first] = pieSlices([1, 1], 10);
    // From the top (0, -10) to the bottom (0, 10) by the right.
    expect(first?.path).toBe(
      "M 0 0 L 0.000 -10.000 A 10 10 0 0 1 0.000 10.000 Z",
    );
  });

  it("uses the long way round for a slice bigger than half", () => {
    expect(pieSlices([3, 1], 10)[0]?.path).toContain("A 10 10 0 1 1");
  });

  it("draws a single value as the whole circle", () => {
    const slices = pieSlices([4], 10);
    expect(slices).toHaveLength(1);
    expect(slices[0]?.share).toBe(1);
    expect(slices[0]?.path).toContain("A 10 10 0 1 1 10 0");
  });

  it("leaves out values that count for nothing, and gives nothing for no values", () => {
    expect(pieSlices([0, 3, -1], 10)).toHaveLength(1);
    expect(pieSlices([], 10)).toEqual([]);
    expect(pieSlices([0, 0], 10)).toEqual([]);
  });
});
