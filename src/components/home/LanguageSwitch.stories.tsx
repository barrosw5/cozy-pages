import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { LanguageSwitch } from "./LanguageSwitch";

const meta = preview.meta({
  title: "Home/LanguageSwitch",
  component: LanguageSwitch,
});

/** Links to the other languages only, each named in its own language. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
  },
});
