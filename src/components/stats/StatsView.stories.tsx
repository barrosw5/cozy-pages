import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleReadings } from "../fixtures/stats";
import { StatsView } from "./StatsView";

const meta = preview.meta({
  title: "Stats/StatsView",
  component: StatsView,
  args: { readings: sampleReadings, undated: 0, year: 2026, onYear: fn() },
});

/** A year of reading: the headline numbers, a summary, the months, the genres and the years. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "2026" })).toBeChecked();
    // Four books finished in 2026 (one of them a re-read): counted by hand from the fixture.
    await expect(
      canvas.getByText(/Acabaste 4 livros|You finished 4 books/),
    ).toBeVisible();
    await expect(
      canvas.getByRole("list", { name: /por mês|per month/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("list", { name: /Por género|By genre/ }),
    ).toBeVisible();
  },
});

/** An earlier year. */
export const EarlierYear = meta.story({
  args: { year: 2025 },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/Acabaste 2 livros|You finished 2 books/),
    ).toBeVisible();
  },
});

/** Nothing finished yet. */
export const Empty = meta.story({
  args: { readings: [], year: 2026 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
    await expect(canvas.queryByRole("radiogroup")).toBeNull();
  },
});

/** Read books with no finish date are not counted, and it says so. */
export const WithUndatedBooks = meta.story({
  args: { undated: 3 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/3 livros lidos|3 read books/)).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Choosing another year asks for it. */
export const ChoosesAYear = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "2025" }));
    await expect(args.onYear).toHaveBeenCalledWith(2025);
  },
});
