import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { GenrePie } from "./GenrePie";

const meta = preview.meta({
  title: "Stats/GenrePie",
  component: GenrePie,
  args: {
    genres: [
      { genre: "classic", count: 5 },
      { genre: "novel", count: 3 },
      { genre: "dystopia", count: 2 },
    ],
    others: 0,
  },
});

/** A slice for each genre, and a list that names each one with its number. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(canvas.getByText("Distopia", { exact: false })).toBeVisible();
  },
});

/** The smallest genres are together in "Others". */
export const WithOthers = meta.story({
  args: { others: 4 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
    await expect(canvas.getByText(/Outros|Others/)).toBeVisible();
  },
});

/** One genre fills the whole pie. */
export const OneGenre = meta.story({
  args: { genres: [{ genre: "classic", count: 5 }] },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
});

/** No genres yet. */
export const Empty = meta.story({
  args: { genres: [], others: 0 },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("list")).toBeNull();
  },
});
