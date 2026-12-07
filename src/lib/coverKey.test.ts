import { describe, expect, it } from "vitest";
import { coverKey } from "./coverKey";
import { demoBooks } from "./demoBooks";

describe("coverKey", () => {
  it("does not change when the books are only put in another order", () => {
    const reversed = [...demoBooks].reverse();
    expect(coverKey(reversed)).toBe(coverKey(demoBooks));
  });

  it("changes when a book is added or a cover changes", () => {
    const [first, ...rest] = demoBooks;
    expect(coverKey(rest)).not.toBe(coverKey(demoBooks));
    expect(
      coverKey([{ ...first!, coverUrl: "https://x.test/a.jpg" }, ...rest]),
    ).not.toBe(coverKey(demoBooks));
  });
});
