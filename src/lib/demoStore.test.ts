import { afterEach, describe, expect, it, vi } from "vitest";
import {
  editDemoBook,
  getDemoChanges,
  removeDemoBook,
  resetDemoChanges,
  subscribeDemoChanges,
} from "./demoStore";

afterEach(resetDemoChanges);

describe("demo changes", () => {
  it("keeps edits per book and tells the followers", () => {
    const listener = vi.fn();
    const stop = subscribeDemoChanges(listener);
    editDemoBook("1", { rating: 4 });
    editDemoBook("1", { status: "read" });
    expect(getDemoChanges().edits["1"]).toEqual({ rating: 4, status: "read" });
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    editDemoBook("2", { rating: 1 });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("remembers deleted books, and gives the same object until something changes", () => {
    const before = getDemoChanges();
    expect(getDemoChanges()).toBe(before);
    removeDemoBook("3");
    expect(getDemoChanges().gone.has("3")).toBe(true);
    expect(getDemoChanges()).not.toBe(before);
  });
});
