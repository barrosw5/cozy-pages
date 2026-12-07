import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { BackLink } from "./BackLink";

const meta = preview.meta({
  title: "Ui/BackLink",
  component: BackLink,
  args: { href: "/library", children: "Back to the library" },
});

/** A chevron and a plain word, as a button-shaped target. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Back to the library" }),
    ).toHaveAttribute("href", expect.stringContaining("/library"));
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
