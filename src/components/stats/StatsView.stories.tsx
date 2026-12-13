import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { readBooks, sampleBooks } from "../fixtures/books";
import { StatsView } from "./StatsView";

const meta = preview.meta({
  title: "Stats/StatsView",
  component: StatsView,
  parameters: { layout: "padded" },
  args: { books: readBooks },
});

/** Everything together: this year's books and pages, authors, favourite book and genres. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: /Top 5/ })).toBeVisible();
    await expect(
      canvas.getByRole("heading", {
        name: new RegExp(String(new Date().getFullYear())),
      }),
    ).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: /Top 5/ })).toBeVisible();
  },
});

/** No finished reading: it says what to do. */
export const Empty = meta.story({
  args: {
    books: sampleBooks.map((book) => ({ ...book, finishedAt: undefined })),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/Ainda não há leituras|no finished readings/),
    ).toBeVisible();
  },
});

/** A read book with no finish date cannot be counted, and the page says how many. */
export const SomeWithoutADate = meta.story({
  args: {
    books: [
      ...readBooks,
      { ...readBooks[0]!, id: "nodate", finishedAt: undefined },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/não tem data de fim|no finish date/),
    ).toBeVisible();
  },
});
