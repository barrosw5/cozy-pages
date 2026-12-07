import type { z } from "zod";

/**
 * Reads a value kept on this device (the view she chose, her filters), checked
 * against a schema, so a changed or damaged value never breaks the page.
 *
 * @param key - Where it is kept.
 * @param schema - What it must look like.
 * @param fallback - Used when nothing is kept, it cannot be read, or it does not match.
 * @returns The value.
 */
export function readStored<T>(
  key: string,
  schema: z.ZodType<T>,
  fallback: T,
): T {
  try {
    const text = localStorage.getItem(key);
    if (text === null) return fallback;
    const parsed = schema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : fallback;
  } catch {
    // Storage may be blocked, or the text may not be JSON: start from the default.
    return fallback;
  }
}

/**
 * Keeps a value on this device.
 *
 * @param key - Where to keep it.
 * @param value - The value (anything JSON can hold).
 */
export function writeStored(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be full or blocked: she just starts from the default next time.
  }
}
