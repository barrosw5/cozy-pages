/** How a title is set on a spine. */
export type TitleLayout = {
  /** One or two lines, in reading order. */
  lines: string[];
  /** The font size, in the same unit as `length` and `thickness`. */
  size: number;
};

/**
 * Decides how a whole title fits on a spine, never cutting it short: on one
 * line, or on two when that lets the letters be bigger. The title is written
 * along the spine, so the line length is the height of the spine.
 *
 * @param title - The full title.
 * @param options.length - How long a line may be (along the spine).
 * @param options.thickness - How much room there is across the spine, for the lines together.
 * @param options.maxSize - The biggest font size wanted.
 * @param options.measure - Width of a text at a font size (for example `ctx.measureText`).
 * @returns The lines and the font size that make the title fit entirely.
 */
export function fitTitle(
  title: string,
  options: {
    length: number;
    thickness: number;
    maxSize: number;
    measure: (text: string, size: number) => number;
  },
): TitleLayout {
  const { length, thickness, maxSize, measure } = options;
  const clean = title.trim().replace(/\s+/g, " ");

  const sizeFor = (lines: string[], lineGap: number) => {
    const longest = Math.max(...lines.map((line) => measure(line, 1)), 0.0001);
    const byLength = length / longest;
    const byThickness = thickness / (lines.length * lineGap);
    return Math.min(maxSize, byLength, byThickness);
  };

  const one = { lines: [clean], size: sizeFor([clean], 1.15) };
  const words = clean.split(" ");
  if (words.length < 2) return one;

  // The split nearest the middle of the title, so both lines are about as long.
  let best = 1;
  let bestGap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const left = words.slice(0, i).join(" ").length;
    const right = words.slice(i).join(" ").length;
    if (Math.abs(left - right) < bestGap) {
      bestGap = Math.abs(left - right);
      best = i;
    }
  }
  const lines = [words.slice(0, best).join(" "), words.slice(best).join(" ")];
  const two = { lines, size: sizeFor(lines, 1.15) };
  return two.size > one.size * 1.15 ? two : one;
}
