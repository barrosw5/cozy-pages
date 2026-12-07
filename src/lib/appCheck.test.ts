import { describe, expect, it } from "vitest";
import { appCheckSiteKey } from "./appCheck";

describe("appCheckSiteKey", () => {
  const on = { siteKey: "site-key", emulators: false, browser: true };

  it("uses the site key in a browser with no emulators", () => {
    expect(appCheckSiteKey(on)).toBe("site-key");
  });

  it("stays off without a key (the variable is optional), even an empty one", () => {
    expect(appCheckSiteKey({ ...on, siteKey: undefined })).toBeNull();
    expect(appCheckSiteKey({ ...on, siteKey: "  " })).toBeNull();
  });

  it("stays off with the emulators and on the server", () => {
    expect(appCheckSiteKey({ ...on, emulators: true })).toBeNull();
    expect(appCheckSiteKey({ ...on, browser: false })).toBeNull();
  });
});
