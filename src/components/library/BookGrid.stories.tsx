import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { BookGrid } from "./BookGrid";

const meta = preview.meta({
  title: "Library/BookGrid",
  component: BookGrid,
  parameters: { layout: "fullscreen" },
  args: { books: sampleBooks },
});

/** Cards with covers. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(
      sampleBooks.length,
    );
  },
});

/** No books yet. */
export const Empty = meta.story({
  args: { books: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByRole("listitem")).toHaveLength(0);
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(
      sampleBooks.length,
    );
  },
});
