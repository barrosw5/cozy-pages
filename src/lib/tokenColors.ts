import { rgbToHex } from "./color";

/**
 * Reads design tokens as real colours. A token such as `--wood` holds
 * `light-dark(#6b4a2f, #8a6342)`, which cannot be used as a colour in a canvas
 * or a 3D scene, so this lets the browser resolve it for the current theme.
 *
 * @param tokens - Token names without the `--` (for example `"wood"`).
 * @returns Each name with its colour as `#rrggbb` for the theme showing now.
 *   A token that is missing or not a colour gives `#000000`.
 */
export function readTokenColors<T extends string>(
  tokens: readonly T[],
): Record<T, string> {
  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  document.body.append(probe);
  const result = {} as Record<T, string>;
  for (const token of tokens) {
    probe.style.color = `var(--${token})`;
    const numbers = getComputedStyle(probe).color.match(/[\d.]+/g) ?? [];
    const [r = 0, g = 0, b = 0] = numbers.map(Number);
    result[token] = rgbToHex({ r, g, b });
  }
  probe.remove();
  return result;
}
