import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { GenresLink } from "./GenresLink";

const meta = preview.meta({
  title: "Library/GenresLink",
  component: GenresLink,
});

/** The link to the page of her types. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: /tipos|types/i }),
    ).toHaveAttribute("href", expect.stringContaining("/library/types"));
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
