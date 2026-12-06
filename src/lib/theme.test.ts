import { describe, expect, it, vi } from "vitest";
import { parseTheme, themeInitScript } from "./theme";

/** Runs the head script with a fake storage and a fake `<html>`. */
function runInitScript(storage: { getItem: (key: string) => unknown }) {
  const setAttribute = vi.fn();
  new Function("localStorage", "document", themeInitScript)(storage, {
    documentElement: { setAttribute },
  });
  return setAttribute;
}

describe("parseTheme", () => {
  it("accepts the three themes", () => {
    expect(parseTheme("system")).toBe("system");
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
  });

  it("falls back to system for anything else", () => {
    expect(parseTheme(null)).toBe("system");
    expect(parseTheme("blue")).toBe("system");
    expect(parseTheme(42)).toBe("system");
  });
});

describe("themeInitScript", () => {
  it("forces the stored dark theme", () => {
    const setAttribute = runInitScript({ getItem: () => "dark" });
    expect(setAttribute).toHaveBeenCalledWith("data-theme", "dark");
  });

  it("forces the stored light theme", () => {
    const setAttribute = runInitScript({ getItem: () => "light" });
    expect(setAttribute).toHaveBeenCalledWith("data-theme", "light");
  });

  it("leaves the system theme when nothing valid is stored", () => {
    expect(runInitScript({ getItem: () => null })).not.toHaveBeenCalled();
    expect(runInitScript({ getItem: () => "system" })).not.toHaveBeenCalled();
    expect(runInitScript({ getItem: () => "<b>" })).not.toHaveBeenCalled();
  });

  it("does not throw when the storage is blocked", () => {
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
    };
    expect(() => runInitScript(blocked)).not.toThrow();
  });
});
