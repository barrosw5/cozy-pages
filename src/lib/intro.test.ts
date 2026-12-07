import { describe, expect, it } from "vitest";
import { hasIntroPlayed, markIntroPlayed } from "./intro";

describe("the loading screen intro", () => {
  it("has not played at first, and remembers once it has (even with no storage to keep it in)", () => {
    expect(hasIntroPlayed()).toBe(false);
    markIntroPlayed();
    expect(hasIntroPlayed()).toBe(true);
  });
});
