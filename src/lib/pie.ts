/** One slice of a pie, ready to draw. */
export type PieSlice = {
  /** How many readings it stands for. */
  value: number;
  /** The SVG path of the slice. */
  path: string;
  /** Its share of the whole, from 0 to 1. */
  share: number;
};

/** The point at an angle on a circle, with 0 at the top and the angle growing clockwise. */
function point(radius: number, angle: number): [number, number] {
  return [radius * Math.sin(angle), -radius * Math.cos(angle)];
}

/**
 * Cuts a pie into slices, clockwise from the top, for a drawing whose middle is (0, 0).
 *
 * @param values - What each slice counts (zeros and negatives are left out).
 * @param radius - The radius of the pie.
 * @returns One slice for each value that counts, in order. A single slice is the whole
 *   circle (an arc cannot start and end on the same point). No values give no slices.
 */
export function pieSlices(
  values: readonly number[],
  radius: number,
): PieSlice[] {
  const counted = values.filter((value) => value > 0);
  const total = counted.reduce((sum, value) => sum + value, 0);
  if (total === 0) return [];
  if (counted.length === 1) {
    const r = radius;
    return [
      {
        value: counted[0]!,
        share: 1,
        path: `M ${-r} 0 A ${r} ${r} 0 1 1 ${r} 0 A ${r} ${r} 0 1 1 ${-r} 0 Z`,
      },
    ];
  }
  let start = 0;
  return counted.map((value) => {
    const share = value / total;
    const end = start + share * Math.PI * 2;
    const [x1, y1] = point(radius, start);
    const [x2, y2] = point(radius, end);
    const large = share > 0.5 ? 1 : 0;
    const path = `M 0 0 L ${x1.toFixed(3)} ${y1.toFixed(3)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z`;
    start = end;
    return { value, share, path };
  });
}
