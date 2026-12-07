import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { LinkButton } from "./LinkButton";

const meta = preview.meta({
  title: "Ui/LinkButton",
  component: LinkButton,
  args: { href: "/try", children: "Try it" },
});

/** The main action. */
export const Primary = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link")).toBeVisible();
  },
});

/** A second action. */
export const Secondary = meta.story({ args: { look: "secondary" } });

/** A quiet action. */
export const Quiet = meta.story({ args: { look: "quiet" } });

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
