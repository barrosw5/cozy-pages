import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Features } from "./Features";

const meta = preview.meta({
  title: "Home/Features",
  component: Features,
  parameters: { layout: "fullscreen" },
});

/** All the features, one after the other, between two gold lines. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByRole("heading", { level: 3 }).length,
    ).toBeGreaterThanOrEqual(6);
  },
});
