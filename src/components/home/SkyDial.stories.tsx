import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SkyDial } from "./SkyDial";

const meta = preview.meta({
  title: "Home/SkyDial",
  component: SkyDial,
  args: { minutes: 8 * 60 },
});

/** Morning: the sun is low on the left. */
export const Morning = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("08:00")).toBeVisible();
  },
});

/** Noon: the sun is at the top. */
export const Noon = meta.story({ args: { minutes: 12 * 60 } });

/** Night: the moon. */
export const Night = meta.story({
  args: { minutes: 23 * 60 + 30 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("23:30")).toBeVisible();
  },
});
