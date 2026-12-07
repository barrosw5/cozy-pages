import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { BookEditor } from "./BookEditor";

const meta = preview.meta({
  title: "Book/BookEditor",
  component: BookEditor,
  parameters: { layout: "fullscreen" },
  args: {
    state: "ready",
    book: sampleBooks[0]!,
    saved: false,
    onSave: fn(),
    onDelete: fn(),
    onReread: fn(),
    onCancel: fn(),
  },
});

/** The page of a book: the cover and every field. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("form")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Apagar livro|Delete book/ }),
    ).toBeVisible();
  },
});

/** After saving. */
export const Saved = meta.story({
  args: { saved: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
  },
});

/** A book with no cover image. */
export const NoCover = meta.story({
  args: { book: sampleBooks[11]! },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("form")).toBeVisible();
  },
});

/** The book is still being read from the library. */
export const Loading = meta.story({
  args: { state: "loading", book: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
  },
});

/** The library could not be read. */
export const Failed = meta.story({
  args: { state: "failed", book: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});

/** No book has this address. */
export const NotFound = meta.story({
  args: { book: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("form")).toBeVisible();
  },
});
