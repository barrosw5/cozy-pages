import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { BookDetail } from "./BookDetail";

const book = sampleBooks[0]!;

const meta = preview.meta({
  title: "Library/BookDetail",
  component: BookDetail,
  args: { book, onClose: () => {} },
});

/** Read-only: the title, authors, rating and a link to edit the book. */
export const ReadOnly = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("article")).toBeVisible();
    await expect(
      canvas.getByRole("img", { name: /Avaliação|Rated/ }),
    ).toBeVisible();
    await expect(canvas.queryByRole("radiogroup")).toBeNull();
    // Without an edit handler (the demo) there is no Edit button.
    await expect(
      canvas.queryByRole("button", { name: /Editar|Edit/ }),
    ).toBeNull();
  },
});

/** With a handler, Edit asks the page to open the edit sheet. */
export const Edits = meta.story({
  tags: ["!dev"],
  args: { onEdit: fn() },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Editar|Edit/ }));
    await expect(args.onEdit).toHaveBeenCalledTimes(1);
  },
});

/** With a handler, the status can be changed. */
export const ChangeableStatus = meta.story({
  args: { onStatus: fn() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup")).toBeVisible();
  },
});

/** A book with no rating shows only what it has. */
export const Bare = meta.story({
  args: { book: sampleBooks[11]! },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("img", { name: /Avaliação|Rated/ }),
    ).toBeNull();
  },
});

/** A change the server has not accepted yet is marked. */
export const NotSynced = meta.story({
  args: { pending: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  args: { onStatus: fn() },
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("article")).toBeVisible();
  },
});

/** Choosing another status calls the handler with it. */
export const PicksAStatus = meta.story({
  tags: ["!dev"],
  args: { onStatus: fn() },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /A ler|Reading/ }));
    await expect(args.onStatus).toHaveBeenCalledWith("reading");
  },
});
