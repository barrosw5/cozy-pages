import { describe, expect, it } from "vitest";
import { fitWithin } from "./imageResize";

describe("fitWithin", () => {
  it("shrinks the longer side to the limit and keeps the shape", () => {
    expect(fitWithin(3000, 4000, 600)).toEqual({ width: 450, height: 600 });
    expect(fitWithin(4000, 3000, 600)).toEqual({ width: 600, height: 450 });
  });
  it("never makes a small picture bigger", () => {
    expect(fitWithin(200, 300, 600)).toEqual({ width: 200, height: 300 });
  });
  it("never gives a side of zero", () => {
    expect(fitWithin(1, 10000, 600)).toEqual({ width: 1, height: 600 });
  });
});
