import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { FeatureSection } from "./FeatureSection";

const meta = preview.meta({
  title: "Home/FeatureSection",
  component: FeatureSection,
  parameters: { layout: "fullscreen" },
  args: {
    id: "demo",
    eyebrow: "On the shelf",
    title: "A feature",
    text: "What it does, in a sentence or two.",
    children: <p>An example goes here.</p>,
  },
});

/** Text on the left, the example on the right. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 3 })).toBeVisible();
  },
});

/** Sides swapped on wide screens. */
export const Flipped = meta.story({
  args: { flip: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 3 })).toBeVisible();
  },
});
