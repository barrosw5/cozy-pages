import { describe, expect, it } from "vitest";
import { coverSource } from "./cover";

describe("coverSource", () => {
  it("prefers her own picture over the address", () => {
    expect(
      coverSource({
        coverImage: "data:image/png;base64,AAAA",
        coverUrl: "https://a.test/c.jpg",
      }),
    ).toBe("data:image/png;base64,AAAA");
  });
  it("uses the address when there is no picture, and gives nothing when there is neither", () => {
    expect(coverSource({ coverUrl: "https://a.test/c.jpg" })).toBe(
      "https://a.test/c.jpg",
    );
    expect(coverSource({})).toBeUndefined();
  });
});
