import { describe, expect, it } from "vitest";
import { homeRedirectTarget } from "./homeRedirect";

const base = {
  hasHomeFlag: false,
  signedInHint: true,
  locales: ["pt", "en"],
  defaultLocale: "pt",
};

describe("homeRedirectTarget", () => {
  it("sends the home page of someone signed in to the library, in the language of the address", () => {
    expect(homeRedirectTarget({ ...base, pathname: "/en" })).toBe(
      "/en/library",
    );
    expect(homeRedirectTarget({ ...base, pathname: "/pt/" })).toBe(
      "/pt/library",
    );
  });

  it("for an address with no language, uses the remembered language, then the default", () => {
    expect(
      homeRedirectTarget({ ...base, pathname: "/", cookieLocale: "en" }),
    ).toBe("/en/library");
    expect(
      homeRedirectTarget({ ...base, pathname: "/", cookieLocale: "xx" }),
    ).toBe("/pt/library");
    expect(homeRedirectTarget({ ...base, pathname: "/" })).toBe("/pt/library");
  });

  it("leaves the page alone when nobody is signed in, or the logo asked for the home page", () => {
    expect(
      homeRedirectTarget({ ...base, pathname: "/en", signedInHint: false }),
    ).toBeNull();
    expect(
      homeRedirectTarget({ ...base, pathname: "/en", hasHomeFlag: true }),
    ).toBeNull();
  });

  it("only touches the home page", () => {
    for (const pathname of [
      "/en/library",
      "/en/try",
      "/en/books/abc",
      "/library",
      "/en/w/xyz",
    ]) {
      expect(homeRedirectTarget({ ...base, pathname })).toBeNull();
    }
  });
});
