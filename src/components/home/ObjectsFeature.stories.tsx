import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ObjectsFeature } from "./ObjectsFeature";

const meta = preview.meta({
  title: "Home/ObjectsFeature",
  component: ObjectsFeature,
  parameters: { layout: "fullscreen" },
});

/** Three covers and the spines they become, wider for more pages. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 3 })).toBeVisible();
    await expect(canvas.getByRole("figure")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("figure")).toBeVisible();
  },
});
