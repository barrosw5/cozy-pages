import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { Spine } from "./Spine";

const meta = preview.meta({
  title: "Shared/Spine",
  component: Spine,
  args: { book: sampleBooks[0]! },
});

/** The spine of a book: its colour, as wide as its pages, with the title down it. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Dom Casmurro")).toBeInTheDocument();
  },
});

/** A long book is wider than a short one. */
export const Thick = meta.story({
  args: { book: { ...sampleBooks[0]!, pageCount: 900 } },
});

/** A short book is thin. */
export const Thin = meta.story({
  args: { book: { ...sampleBooks[0]!, pageCount: 80 } },
});

/** A book in a series shows its number upright at the foot of the spine. */
export const InASeries = meta.story({
  args: { book: { ...sampleBooks[0]!, volume: 2 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("2")).toBeInTheDocument();
    await expect(canvas.getByText("Dom Casmurro")).toBeInTheDocument();
  },
});
