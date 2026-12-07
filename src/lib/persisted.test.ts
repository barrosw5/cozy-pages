// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { librarySheetSchema } from "./librarySheet";
import { readStored, writeStored } from "./persisted";

/** A tiny stand-in for the browser's storage. */
function fakeStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

beforeEach(() => vi.stubGlobal("localStorage", fakeStorage()));
afterEach(() => vi.unstubAllGlobals());

const schema = z.enum(["shelf", "carousel", "grid"]);

describe("readStored and writeStored", () => {
  it("gives back what was kept", () => {
    writeStored("view", "carousel");
    expect(readStored("view", schema, "shelf")).toBe("carousel");
  });

  it("falls back when nothing is kept, or what is kept is not valid or not JSON", () => {
    expect(readStored("view", schema, "shelf")).toBe("shelf");
    writeStored("view", "wall");
    expect(readStored("view", schema, "shelf")).toBe("shelf");
    localStorage.setItem("view", "{oops");
    expect(readStored("view", schema, "shelf")).toBe("shelf");
  });

  it("never throws when the storage is blocked", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(readStored("view", schema, "grid")).toBe("grid");
    expect(() => writeStored("view", "grid")).not.toThrow();
  });
});

describe("the kept library sheet", () => {
  it("keeps a sheet, and starts at the shelf for a view kept by the old version (the carousel and the grid are gone)", () => {
    writeStored("sheet", "list");
    expect(readStored("sheet", librarySheetSchema, "shelf")).toBe("list");
    for (const old of ["carousel", "grid"]) {
      writeStored("sheet", old);
      expect(readStored("sheet", librarySheetSchema, "shelf")).toBe("shelf");
    }
  });
});
