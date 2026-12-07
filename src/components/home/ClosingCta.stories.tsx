import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ClosingCta } from "./ClosingCta";

const meta = preview.meta({
  title: "Home/ClosingCta",
  component: ClosingCta,
  parameters: { layout: "fullscreen" },
});

/** The last word: start a shelf. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(2);
  },
});
