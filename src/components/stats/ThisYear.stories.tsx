import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ThisYear } from "./ThisYear";

const meta = preview.meta({
  title: "Stats/ThisYear",
  component: ThisYear,
  args: {
    totals: { year: 2026, books: 14, pages: 4380, withoutPages: 0 },
  },
});

/** Books and pages finished this year, the pages written for the language (4,380 or 4380). */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: /2026/ })).toBeVisible();
    await expect(canvas.getByText("14")).toBeVisible();
    await expect(canvas.getByText(/^4[\s,.  ]?380$/)).toBeVisible();
  },
});

/** Nothing finished yet this year: it says so instead of showing zeros. */
export const NoneYet = meta.story({
  args: { totals: { year: 2026, books: 0, pages: 0, withoutPages: 0 } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("term")).toBeNull();
  },
});

/** Some books have no page count: the page says how many are not in the pages. */
export const SomeWithoutPages = meta.story({
  args: { totals: { year: 2026, books: 5, pages: 1200, withoutPages: 2 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/2/, { selector: "p" })).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Books with no page count at all: zero is written in the plural ("0 páginas lidas"). */
export const NoPages = meta.story({
  args: { totals: { year: 2026, books: 5, pages: 0, withoutPages: 5 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/páginas lidas|pages read/)).toBeVisible();
  },
});
