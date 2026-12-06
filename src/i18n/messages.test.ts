import { describe, expect, it } from "vitest";
import en from "./messages/en.json";
import pt from "./messages/pt.json";

type Messages = { [key: string]: string | Messages };

/** Lista as chaves de um objeto de mensagens como caminhos (`Home.title`). */
function flattenKeys(messages: Messages, prefix = ""): string[] {
  return Object.entries(messages).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? [path] : flattenKeys(value, path);
  });
}

describe("mensagens", () => {
  const enKeys = flattenKeys(en);
  const ptKeys = flattenKeys(pt);

  it("todas as chaves de en existem em pt", () => {
    expect(enKeys.filter((key) => !ptKeys.includes(key))).toEqual([]);
  });

  it("todas as chaves de pt existem em en", () => {
    expect(ptKeys.filter((key) => !enKeys.includes(key))).toEqual([]);
  });

  it("nenhuma mensagem está vazia", () => {
    const empty = (messages: Messages, prefix = ""): string[] =>
      Object.entries(messages).flatMap(([key, value]) => {
        const path = prefix ? `${prefix}.${key}` : key;
        if (typeof value !== "string") return empty(value, path);
        return value.trim() === "" ? [path] : [];
      });
    expect([...empty(en), ...empty(pt)]).toEqual([]);
  });
});
