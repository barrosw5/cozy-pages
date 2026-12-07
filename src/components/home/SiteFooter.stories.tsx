import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SiteFooter } from "./SiteFooter";

const meta = preview.meta({
  title: "Home/SiteFooter",
  component: SiteFooter,
  parameters: { layout: "fullscreen" },
});

/** The logo, one line about it and the language. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("contentinfo")).toBeVisible();
  },
});
