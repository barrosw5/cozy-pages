import { describe, expect, it } from "vitest";
import { shortcutFor, type ShortcutEvent } from "./shortcuts";

const press = (
  key: string,
  extra: Partial<ShortcutEvent> = {},
): ShortcutEvent => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  isComposing: false,
  target: { tagName: "BODY", isContentEditable: false },
  ...extra,
});

describe("shortcutFor", () => {
  it("maps each plain key to its action", () => {
    expect(shortcutFor(press("n"))).toBe("add");
    expect(shortcutFor(press("/"))).toBe("search");
    expect(shortcutFor(press("1"))).toBe("shelf");
    expect(shortcutFor(press("2"))).toBe("list");
    expect(shortcutFor(press("3"))).toBe("stats");
    expect(shortcutFor(press("?"))).toBe("help");
  });

  it("ignores other keys, including the arrows", () => {
    expect(shortcutFor(press("x"))).toBeNull();
    expect(shortcutFor(press("ArrowLeft"))).toBeNull();
  });

  it("leaves the browser, system and reordering combinations alone", () => {
    expect(shortcutFor(press("n", { ctrlKey: true }))).toBeNull();
    expect(shortcutFor(press("n", { metaKey: true }))).toBeNull();
    expect(shortcutFor(press("1", { altKey: true }))).toBeNull();
  });

  it("never takes a key typed in a field", () => {
    for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) {
      expect(
        shortcutFor(
          press("n", { target: { tagName, isContentEditable: false } }),
        ),
      ).toBeNull();
    }
    expect(
      shortcutFor(
        press("n", { target: { tagName: "DIV", isContentEditable: true } }),
      ),
    ).toBeNull();
  });

  it("ignores keys while text is being composed", () => {
    expect(shortcutFor(press("n", { isComposing: true }))).toBeNull();
  });
});
