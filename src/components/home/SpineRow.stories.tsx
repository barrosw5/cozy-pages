import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { SpineRow } from "./SpineRow";

const meta = preview.meta({
  title: "Home/SpineRow",
  component: SpineRow,
  args: { books: sampleBooks.filter((b) => b.id !== "5").slice(0, 7) },
});

/** Books standing on a plank, as wide as their pages are many. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(7);
  },
});

/** A single book. */
export const One = meta.story({ args: { books: sampleBooks.slice(0, 1) } });
