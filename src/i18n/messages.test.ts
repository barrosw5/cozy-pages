import { describe, expect, it } from "vitest";
import en from "./messages/en.json";
import pt from "./messages/pt.json";

type Messages = { [key: string]: string | Messages };

/** Lists the keys of a messages object as paths (`Home.title`). */
function flattenKeys(messages: Messages, prefix = ""): string[] {
  return Object.entries(messages).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? [path] : flattenKeys(value, path);
  });
}

describe("messages", () => {
  const enKeys = flattenKeys(en);
  const ptKeys = flattenKeys(pt);

  it("every key in en exists in pt", () => {
    expect(enKeys.filter((key) => !ptKeys.includes(key))).toEqual([]);
  });

  it("every key in pt exists in en", () => {
    expect(ptKeys.filter((key) => !enKeys.includes(key))).toEqual([]);
  });

  it("no message is empty", () => {
    const empty = (messages: Messages, prefix = ""): string[] =>
      Object.entries(messages).flatMap(([key, value]) => {
        const path = prefix ? `${prefix}.${key}` : key;
        if (typeof value !== "string") return empty(value, path);
        return value.trim() === "" ? [path] : [];
      });
    expect([...empty(en), ...empty(pt)]).toEqual([]);
  });
});
