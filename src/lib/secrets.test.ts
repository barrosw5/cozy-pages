import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

/** Every source file under a folder. */
function sources(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|tsx|mjs)$/.test(name) && !/\.(test|stories)\./.test(name)
      ? [path]
      : [];
  });
}

const all = sources("src");
const read = (path: string) => readFileSync(path, "utf8");

describe("secrets", () => {
  it("the Google Books key is only read by the route handlers (the server)", () => {
    const readers = all.filter((path) =>
      read(path).includes("GOOGLE_BOOKS_KEY"),
    );
    expect(readers.length).toBeGreaterThan(0);
    for (const path of readers) {
      expect(relative("src", path).split(sep).slice(0, 2)).toEqual([
        "app",
        "api",
      ]);
    }
  });

  it("no variable that can be a secret starts with NEXT_PUBLIC_ (those are sent to every browser)", () => {
    const names = new Set(
      all.flatMap((path) => read(path).match(/NEXT_PUBLIC_[A-Z0-9_]+/g) ?? []),
    );
    for (const name of names) {
      expect(name).not.toMatch(
        /SECRET|PRIVATE|TOKEN|PASSWORD|BOOKS_KEY|SERVICE_ACCOUNT/,
      );
    }
  });

  it(".env.example holds no value for the secret ones and nothing but empty or example values", () => {
    const lines = readFileSync(".env.example", "utf8")
      .split("\n")
      .filter((line) => /^[A-Z_]+=/.test(line));
    for (const line of lines) {
      const [name, value = ""] = line.split("=");
      if (name === "NEXT_PUBLIC_USE_EMULATORS") continue;
      expect(value.trim(), name).toBe("");
    }
  });
});
