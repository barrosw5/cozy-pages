import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { MonthBars } from "./MonthBars";

const meta = preview.meta({
  title: "Stats/MonthBars",
  component: MonthBars,
  args: {
    label: "Books finished per month",
    counts: [1, 0, 2, 0, 0, 3, 0, 0, 1, 0, 0, 4],
  },
});

/** Twelve columns, with the count above the months that have books. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(12);
  },
});

/** A year with nothing in it. */
export const Empty = meta.story({
  args: { counts: Array.from({ length: 12 }, () => 0) },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(12);
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
