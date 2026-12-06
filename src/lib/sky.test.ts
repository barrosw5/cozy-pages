import { describe, expect, it } from "vitest";
import { applySky, minutesOfDay, skyAt, skyInitScript } from "./sky";

const at = (hours: number) => skyAt(hours * 60);

describe("skyAt", () => {
  it("is full daylight at noon and dark at midnight", () => {
    expect(at(12).daylight).toBe(1);
    expect(at(0).daylight).toBe(0);
  });

  it("changes smoothly through dawn and dusk", () => {
    const dawn = [5.5, 6, 6.5, 7, 7.5].map((h) => at(h).daylight);
    expect(dawn).toEqual([...dawn].sort((a, b) => a - b));
    expect(at(6.5).daylight).toBeGreaterThan(0);
    expect(at(6.5).daylight).toBeLessThan(1);
  });

  it("moves the sun from the left in the morning to the right in the evening", () => {
    expect(at(7).lightPosition[0]).toBeLessThan(0);
    expect(at(17).lightPosition[0]).toBeGreaterThan(0);
    expect(Math.abs(at(12).lightPosition[0])).toBeLessThan(0.01);
  });

  it("puts the moon on the same path at night", () => {
    expect(at(19).lightPosition[0]).toBeLessThan(0);
    expect(at(5).lightPosition[0]).toBeGreaterThan(0);
  });

  it("lights a lamp only when the sun is down", () => {
    expect(at(12).lampIntensity).toBe(0);
    expect(at(0).lampIntensity).toBeGreaterThan(1);
  });

  it("uses dark text by day and light text by night", () => {
    expect(at(12).ink).toBe(1);
    expect(at(0).ink).toBe(0);
  });

  it("never puts the page surfaces in the grey middle", () => {
    for (let minute = 0; minute < 1440; minute += 5) {
      const { tone, ink } = skyAt(minute);
      if (ink === 1) expect(tone).toBeGreaterThanOrEqual(0.85);
      else expect(tone).toBeLessThanOrEqual(0.1);
    }
  });

  it("flips text and surfaces together, once at dawn and once at dusk", () => {
    let flips = 0;
    let previous = skyAt(0).ink;
    for (let minute = 1; minute < 1440; minute++) {
      const { ink } = skyAt(minute);
      if (ink !== previous) flips++;
      previous = ink;
    }
    expect(flips).toBe(2);
  });

  it("wraps around the day", () => {
    expect(skyAt(24 * 60 + 12 * 60).daylight).toBe(1);
    expect(skyAt(-60 * 12).daylight).toBe(1);
  });
});

describe("minutesOfDay", () => {
  it("counts from midnight", () => {
    expect(minutesOfDay(new Date(2026, 0, 1, 13, 30, 0))).toBe(13 * 60 + 30);
  });
});

describe("the head script", () => {
  it("sets the same variables as applySky for the current time", () => {
    const expected = new Map<string, string>();
    const root = {
      style: { setProperty: (k: string, v: string) => expected.set(k, v) },
    };
    const original = globalThis.document;
    // Run the real function against a fake document.
    globalThis.document = { documentElement: root } as unknown as Document;
    try {
      applySky(minutesOfDay(new Date()));
      const fromFunction = new Map(expected);
      expected.clear();
      new Function(skyInitScript())();
      expect(expected).toEqual(fromFunction);
    } finally {
      globalThis.document = original;
    }
  });
});
