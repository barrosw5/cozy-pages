import { readFileSync } from "node:fs";

type Tree = { [key: string]: string | Tree };

const pt = JSON.parse(
  readFileSync("src/i18n/messages/pt.json", "utf8"),
) as Tree;

/**
 * The text of the app, read from its own translations (never written by hand in a test, so a changed text
 * does not break the tests and a missing one does). The tests run in Portuguese, the default language.
 *
 * @param path - The key, for example `"Library.sheets.list"`.
 * @param values - What fills the `{name}` places of the text.
 * @returns The text.
 * @throws Error if the key does not exist.
 */
export function t(
  path: string,
  values: Record<string, string | number> = {},
): string {
  let node: string | Tree | undefined = pt;
  for (const part of path.split(".")) {
    node = typeof node === "object" ? node[part] : undefined;
  }
  if (typeof node !== "string") throw new Error(`No text for ${path}`);
  return node.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in values ? String(values[name]) : whole,
  );
}

/** A matcher for a text, which ignores what is only between `{}` (plural forms) by taking its start. */
export function startOf(text: string): RegExp {
  const plain = text.split("{")[0]!.trim();
  return new RegExp(plain.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
}
