import { describe, expect, it } from "vitest";
import { DPR_WINDOW, NEW_DPR_WATCH, watchFrame } from "./adaptiveDpr";

/** Runs many frames of the same length. */
function run(frames: number, delta: number, dpr: number) {
  let watch = NEW_DPR_WATCH;
  for (let i = 0; i < frames; i += 1) {
    ({ watch, dpr } = watchFrame(watch, delta, dpr));
  }
  return dpr;
}

describe("watchFrame", () => {
  it("keeps the pixels while the frames come at 60 fps", () => {
    expect(run(DPR_WINDOW * 4, 1 / 60, 1.5)).toBe(1.5);
  });

  it("draws fewer pixels, a step at a time, when the frames are slow", () => {
    expect(run(DPR_WINDOW, 1 / 30, 2)).toBe(1.75);
    expect(run(DPR_WINDOW * 3, 1 / 30, 2)).toBe(1.25);
  });

  it("never goes below one pixel per CSS pixel", () => {
    expect(run(DPR_WINDOW * 20, 1 / 20, 1.5)).toBe(1);
  });

  it("does not count the idle time between two movements as slow frames", () => {
    let watch = NEW_DPR_WATCH;
    let dpr = 2;
    for (let i = 0; i < DPR_WINDOW * 2; i += 1) {
      // A fast frame, then a long idle gap: the scene only draws when something moves.
      ({ watch, dpr } = watchFrame(watch, i % 2 ? 2 : 1 / 60, dpr));
    }
    expect(dpr).toBe(2);
  });
});
