import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { StatsLink } from "./StatsLink";

const meta = preview.meta({
  title: "Library/StatsLink",
  component: StatsLink,
});

/** The link to the statistics. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: /Estatísticas|Statistics/ }),
    ).toHaveAttribute("href", expect.stringContaining("/library/stats"));
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
