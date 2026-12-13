import { describe, expect, it } from "vitest";
import { pullIntent, shouldDismiss } from "./sheetPull";

describe("shouldDismiss", () => {
  it("closes a sheet pulled far, or flicked down quickly", () => {
    expect(shouldDismiss(150, 0)).toBe(true);
    expect(shouldDismiss(60, 1)).toBe(true);
  });

  it("lets a short or slow pull settle back, and a flick up never closes", () => {
    expect(shouldDismiss(60, 0.1)).toBe(false);
    expect(shouldDismiss(20, 2)).toBe(false);
    expect(shouldDismiss(60, -1)).toBe(false);
  });
});

describe("pullIntent", () => {
  it("pulls when the finger goes down and everything under it is at its top", () => {
    expect(pullIntent(1, 20, true)).toBe("pull");
  });

  it("scrolls when the content is scrolled, the finger goes up, or the move is sideways", () => {
    expect(pullIntent(0, 20, false)).toBe("scroll");
    expect(pullIntent(0, -20, true)).toBe("scroll");
    expect(pullIntent(30, 10, true)).toBe("scroll");
  });

  it("waits until the finger has moved enough to tell", () => {
    expect(pullIntent(2, 3, true)).toBe("wait");
  });
});
