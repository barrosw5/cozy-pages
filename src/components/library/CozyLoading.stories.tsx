import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { CozyLoading } from "./CozyLoading";

const meta = preview.meta({
  title: "Library/CozyLoading",
  component: CozyLoading,
  parameters: { layout: "fullscreen" },
});

/** The screen shown while the library gets ready. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
  },
});

/** Fading away, once the shelf is ready. */
export const Leaving = meta.story({
  args: { leaving: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveClass("opacity-0");
  },
});
