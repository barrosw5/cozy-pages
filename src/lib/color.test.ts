import { describe, expect, it } from "vitest";
import { dominantColor, hexToRgb, readableTextOn, rgbToHex } from "./color";

/** Builds RGBA pixels: `count` pixels of one colour. */
function pixels(
  count: number,
  [r, g, b, a = 255]: [number, number, number, number?],
): number[] {
  return Array.from({ length: count }, () => [r, g, b, a]).flat();
}

describe("hex and rgb", () => {
  it("converts both ways", () => {
    expect(hexToRgb("#2d5a3d")).toEqual({ r: 45, g: 90, b: 61 });
    expect(rgbToHex({ r: 45, g: 90, b: 61 })).toBe("#2d5a3d");
  });

  it("clamps and rounds", () => {
    expect(rgbToHex({ r: 300, g: -4, b: 10.4 })).toBe("#ff000a");
  });
});

describe("dominantColor", () => {
  it("returns the colour of a flat image", () => {
    expect(dominantColor(pixels(50, [45, 90, 61]))).toBe("#2d5a3d");
  });

  it("ignores a white border and a black frame", () => {
    const data = [
      ...pixels(80, [255, 255, 255]),
      ...pixels(80, [0, 0, 0]),
      ...pixels(20, [180, 60, 40]),
    ];
    expect(dominantColor(data)).toBe("#b43c28");
  });

  it("ignores see-through pixels", () => {
    const data = [...pixels(50, [200, 0, 0, 0]), ...pixels(5, [10, 120, 200])];
    expect(dominantColor(data)).toBe("#0a78c8");
  });

  it("gives null when nothing is usable", () => {
    expect(dominantColor([])).toBeNull();
    expect(dominantColor(pixels(10, [255, 255, 255]))).toBeNull();
  });
});

describe("readableTextOn", () => {
  it("picks light text on dark colours and dark text on light ones", () => {
    expect(readableTextOn("#2d5a3d")).toBe("light");
    expect(readableTextOn("#d8c7a5")).toBe("dark");
  });

  it("gives mid-tone colours the text with the better contrast (regression: mustard got light text at 2.9 to 1)", () => {
    expect(readableTextOn("#b8862f")).toBe("dark");
  });
});
