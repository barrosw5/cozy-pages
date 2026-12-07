import { describe, expect, it } from "vitest";
import { chunkBy } from "./chunk";

describe("chunkBy", () => {
  const one = () => 1;

  it("keeps every item, in order", () => {
    expect(chunkBy([1, 2, 3, 4, 5], one, 2, 100)).toEqual([
      [1, 2],
      [3, 4],
      [5],
    ]);
  });

  it("starts a new group when the size would pass the limit", () => {
    expect(chunkBy([5, 5, 5, 1], (n) => n, 100, 10)).toEqual([
      [5, 5],
      [5, 1],
    ]);
  });

  it("gives an item that is too big a group of its own", () => {
    expect(chunkBy([1, 50, 1], (n) => n, 100, 10)).toEqual([[1], [50], [1]]);
  });

  it("gives nothing for nothing", () => {
    expect(chunkBy([], one, 2, 2)).toEqual([]);
  });
});
