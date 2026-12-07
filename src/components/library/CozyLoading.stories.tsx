import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { CozyLoading } from "./CozyLoading";

const meta = preview.meta({
  title: "Library/CozyLoading",
  component: CozyLoading,
  parameters: { layout: "fullscreen" },
  // It fills the 3D area of the page, so the story gives it an area to fill.
  decorators: [
    (Story) => (
      <div className="relative h-96 w-full">
        <Story />
      </div>
    ),
  ],
});

/** The screen shown over the 3D area while the shelf gets ready. */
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
