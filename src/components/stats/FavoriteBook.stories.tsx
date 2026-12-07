import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { readBooks, sampleBooks } from "../fixtures/books";
import { FavoriteBook } from "./FavoriteBook";

const meta = preview.meta({
  title: "Stats/FavoriteBook",
  component: FavoriteBook,
  args: { book: readBooks[0]! },
});

/** Her favourite book: the cover, the title and the stars. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("Quincas Borba")[0]!).toBeVisible();
    await expect(canvas.getByRole("img")).toBeVisible();
  },
});

/** A book with a cover picture. */
export const WithCover = meta.story({
  args: { book: { ...sampleBooks[0]!, rating: 5 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(sampleBooks[0]!.title)).toBeVisible();
  },
});

/** No rated book yet. */
export const None = meta.story({
  args: { book: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/avaliação|Rate a book/)).toBeVisible();
  },
});
