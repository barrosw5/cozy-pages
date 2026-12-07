import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SiteHeader } from "./SiteHeader";

const meta = preview.meta({
  title: "Home/SiteHeader",
  component: SiteHeader,
  parameters: { layout: "fullscreen" },
});

/** The logo, the way to the features, the other language, "Sign in" and "Try it". */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link").length).toBeGreaterThanOrEqual(4);
    await expect(
      canvas.getByRole("link", { name: /Experimentar|Try it/ }),
    ).toHaveAttribute("href", expect.stringContaining("/try"));
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation")).toBeVisible();
  },
});
