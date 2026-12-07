import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { YearMostRead } from "./YearMostRead";

const meta = preview.meta({
  title: "Stats/YearMostRead",
  component: YearMostRead,
  args: { busiest: { year: 2026, count: 12 } },
});

/** The year she read most in, big. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("2026")).toBeVisible();
    await expect(canvas.getByText(/12/)).toBeVisible();
  },
});

/** Nothing finished yet. */
export const None = meta.story({
  args: { busiest: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Ainda não|not finished/)).toBeVisible();
  },
});
