/**
 * The sky: where the sun or the moon is, and how bright the day is, for a
 * time of day. It drives the colours of the page and the light in the 3D
 * shelf, so the whole site follows the person's own day and night.
 *
 * These numbers describe light, not design colours: the design colours stay
 * tokens in `globals.css`.
 */

/** Everything that changes with the time of day. */
export type Sky = {
  /** 0 at night, 1 in full daylight, smooth in between (dawn and dusk). */
  daylight: number;
  /** 1 when dark text reads best on the page, 0 when light text does. Flips once, around dusk. */
  ink: 0 | 1;
  /**
   * How light the page surfaces are, from 0 (dark wood) to 1 (cream paper). It
   * never sits in the grey middle: at most 0.1 when `ink` is 0 and at least
   * 0.85 when it is 1, so the text always has the contrast it needs. It jumps
   * once, when `ink` flips (the page eases the jump).
   */
  tone: number;
  /** Where the sun (or the moon at night) is, in scene units. It crosses the sky from left to right. */
  lightPosition: [number, number, number];
  /** The colour of that light: orange near the horizon, white at noon, pale blue for the moon. */
  lightColor: string;
  lightIntensity: number;
  /** The colour and strength of the light that comes from everywhere. */
  ambientColor: string;
  ambientIntensity: number;
  /** A warm lamp that takes over from the sun, 0 by day. */
  lampIntensity: number;
  lampColor: string;
};

/**
 * The minutes since midnight of a date, in the local time zone.
 *
 * @param date - The moment to read.
 * @returns Minutes since midnight, with the seconds as a fraction.
 */
export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function channel(hex: string, index: number): number {
  return Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
}

/** Mixes two `#rrggbb` colours (0 gives `from`, 1 gives `to`). */
function mix(from: string, to: string, amount: number): string {
  const part = (i: number) =>
    Math.round(channel(from, i) + (channel(to, i) - channel(from, i)) * amount)
      .toString(16)
      .padStart(2, "0");
  return `#${part(0)}${part(1)}${part(2)}`;
}

/**
 * Works out the sky at a time of day. The sun rises at 06:00 on the left,
 * is highest at 12:00 and sets at 18:00 on the right; the moon takes the same
 * path from 18:00 to 06:00.
 *
 * @param minutes - Minutes since midnight (0 to 1440; other values wrap around).
 * @returns The sky at that time.
 */
export function skyAt(minutes: number): Sky {
  const hours = (((minutes / 60) % 24) + 24) % 24;
  // How far along its path the sun is (0 at 06:00, 1 at 18:00), and the same for the moon.
  const sunPath = (hours - 6) / 12;
  const moonPath = ((hours - 18 + 24) % 24) / 12;
  const sunHeight = Math.sin(Math.PI * sunPath);
  const daylight = smoothstep(-0.1, 0.3, sunHeight);

  const sunUp = sunHeight > 0;
  const path = sunUp ? sunPath : moonPath;
  const height = Math.sin(Math.PI * path);
  const lightPosition: [number, number, number] = [
    -Math.cos(Math.PI * path) * 8,
    height * 6 + 0.5,
    6,
  ];

  const ink: 0 | 1 = daylight >= 0.5 ? 1 : 0;
  const sunColor = mix("#ff9a4d", "#fff4e0", smoothstep(0, 0.5, height));
  const sunWeight = smoothstep(-0.05, 0.2, sunHeight);
  return {
    daylight,
    ink,
    tone: ink ? 0.7 + daylight * 0.3 : daylight * 0.2,
    lightPosition,
    lightColor: mix("#a9bfff", sunColor, sunWeight),
    lightIntensity: 0.6 + sunWeight * 1.4,
    ambientColor: mix("#4a5a8f", "#ffffff", daylight),
    ambientIntensity: 0.3 + daylight * 1.15,
    lampIntensity: (1 - daylight) * 1.6,
    lampColor: "#ffb866",
  };
}

/**
 * Puts the sky on `<html>` as the CSS variables `--tone` and `--ink`, which
 * `globals.css` turns into the colours of the page.
 *
 * @param minutes - Minutes since midnight.
 */
export function applySky(minutes: number): void {
  const { tone, ink } = skyAt(minutes);
  const root = document.documentElement;
  root.style.setProperty("--tone", tone.toFixed(3));
  root.style.setProperty("--ink", String(ink));
}

/**
 * A script for `<head>` that sets the sky before the first paint, so the page
 * never flashes the wrong time of day. It is the code of `skyAt` and
 * `applySky` themselves, so the two cannot drift apart.
 */
export function skyInitScript(): string {
  return `(function(){${smoothstep}${channel}${mix}${skyAt}${minutesOfDay}${applySky}try{applySky(minutesOfDay(new Date()))}catch(e){}})()`;
}
