import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { RatingStars } from "./RatingStars";

const meta = preview.meta({
  title: "Shared/RatingStars",
  component: RatingStars,
  args: { rating: 4 },
});

/** A rating of four out of five, read out in words. */
export const Rated = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("img", { name: /Avaliação|Rated/ }),
    ).toBeVisible();
  },
});

/** The best rating. */
export const FullMarks = meta.story({ args: { rating: 5 } });

/** A book she has not rated shows nothing. */
export const NotRated = meta.story({
  args: { rating: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("img")).toBeNull();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("img", { name: /Avaliação|Rated/ }),
    ).toBeVisible();
  },
});
