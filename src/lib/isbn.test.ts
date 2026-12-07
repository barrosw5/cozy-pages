import { describe, expect, it } from "vitest";
import { isbn10To13, isbn13To10, normalizeIsbn, toIsbn13 } from "./isbn";

describe("normalizeIsbn", () => {
  it("accepts valid ISBN-13 and ISBN-10, with hyphens and spaces", () => {
    expect(normalizeIsbn("978-0-14-143951-8")).toBe("9780141439518");
    expect(normalizeIsbn(" 0 14 143951 3 ")).toBe("0141439513");
    expect(normalizeIsbn("0-8044-2957-X")).toBe("080442957X");
    expect(normalizeIsbn("0-8044-2957-x")).toBe("080442957X");
  });

  it("rejects a wrong check digit", () => {
    expect(normalizeIsbn("9780141439519")).toBeNull();
    expect(normalizeIsbn("0141439514")).toBeNull();
  });

  it("rejects a wrong length, wrong characters and non-book barcodes", () => {
    expect(normalizeIsbn("")).toBeNull();
    expect(normalizeIsbn("12345")).toBeNull();
    expect(normalizeIsbn("97801414395X8")).toBeNull();
    // A valid EAN-13 that is not a book (it does not start with 978 or 979).
    expect(normalizeIsbn("4006381333931")).toBeNull();
  });
});

describe("conversions", () => {
  it("converts ISBN-10 to ISBN-13 and back", () => {
    expect(isbn10To13("0141439513")).toBe("9780141439518");
    expect(isbn13To10("9780141439518")).toBe("0141439513");
    expect(isbn10To13("080442957X")).toBe("9780804429573");
    expect(isbn13To10("9780804429573")).toBe("080442957X");
  });

  it("has no ISBN-10 for the 979 prefix, and rejects invalid input", () => {
    expect(isbn13To10("9791090636071")).toBeNull();
    expect(isbn10To13("0141439514")).toBeNull();
    expect(isbn13To10("9780141439519")).toBeNull();
  });

  it("toIsbn13 gives one form for both", () => {
    expect(toIsbn13("0-14-143951-3")).toBe("9780141439518");
    expect(toIsbn13("978-0-14-143951-8")).toBe("9780141439518");
    expect(toIsbn13("nonsense")).toBeNull();
  });
});
