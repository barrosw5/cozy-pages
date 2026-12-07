import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Wordmark } from "./Wordmark";

const meta = preview.meta({ title: "Shared/Wordmark", component: Wordmark });

/** The logo: a few books on a shelf and the name. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Cozypages")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
