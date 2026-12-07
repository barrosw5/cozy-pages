/** A colour as red, green and blue, each from 0 to 255. */
export type Rgb = { r: number; g: number; b: number };

/**
 * Turns `#rrggbb` into numbers.
 *
 * @param hex - A lowercase `#rrggbb` colour.
 * @returns The red, green and blue parts.
 */
export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

/** Turns red, green and blue (0 to 255, rounded) into a lowercase `#rrggbb`. */
export function rgbToHex({ r, g, b }: Rgb): string {
  const part = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`;
}

/** The relative luminance of a colour, from 0 (black) to 1 (white). */
function luminance({ r, g, b }: Rgb): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** The light and the dark text colours of the spines (`--spine-on-dark` and `--spine-on-light` in globals.css). */
const LIGHT_TEXT = "#f6f0e4";
const DARK_TEXT = "#1f1a14";

/**
 * Says whether light or dark text reads better on a colour: the one with the
 * higher contrast ratio (WCAG), so mid-tone colours such as mustard get dark text.
 *
 * @param hex - The background colour, as `#rrggbb`.
 * @returns `"light"` for dark backgrounds, `"dark"` for light ones.
 */
export function readableTextOn(hex: string): "light" | "dark" {
  const background = luminance(hexToRgb(hex)) + 0.05;
  const light = (luminance(hexToRgb(LIGHT_TEXT)) + 0.05) / background;
  const dark = background / (luminance(hexToRgb(DARK_TEXT)) + 0.05);
  return light >= dark ? "light" : "dark";
}

/**
 * Finds the main colour of an image: the average of its coloured pixels.
 * Nearly white and nearly black pixels, and see-through ones, are skipped,
 * so a cover with a white border or a black frame still gives its real colour.
 * Pixels that are more saturated count more, so a small bright title does not
 * lose to a grey background but a big grey background does not turn it grey.
 *
 * @param data - RGBA pixels, four numbers each (as `ImageData.data`).
 * @returns A lowercase `#rrggbb`, or `null` when no pixel was usable
 *   (for example an empty or fully white image).
 */
export function dominantColor(data: ArrayLike<number>): string | null {
  let r = 0;
  let g = 0;
  let b = 0;
  let weight = 0;
  for (let i = 0; i + 3 < data.length; i += 4) {
    const alpha = data[i + 3] ?? 0;
    const red = data[i] ?? 0;
    const green = data[i + 1] ?? 0;
    const blue = data[i + 2] ?? 0;
    if (alpha < 128) continue;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    if (max > 235 && min > 215) continue; // paper white
    if (max < 25) continue; // black
    const saturation = max === 0 ? 0 : (max - min) / max;
    const w = 0.2 + saturation;
    r += red * w;
    g += green * w;
    b += blue * w;
    weight += w;
  }
  if (weight === 0) return null;
  return rgbToHex({ r: r / weight, g: g / weight, b: b / weight });
}
