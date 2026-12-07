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

/** Read-only: the title, authors, year, rating, synopsis and a link to the book's page. */
export const ReadOnly = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("article")).toBeVisible();
    await expect(
      canvas.getByRole("img", { name: /Avaliação|Rated/ }),
    ).toBeVisible();
    await expect(canvas.queryByRole("radiogroup")).toBeNull();
    await expect(
      canvas.getByRole("link", { name: /Ver detalhes|See details/ }),
    ).toHaveAttribute("href", expect.stringContaining("/books/1"));
  },
});

/** With a handler, the status can be changed. */
export const ChangeableStatus = meta.story({
  args: { onStatus: fn() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup")).toBeVisible();
  },
});

/** A book with no synopsis, rating or year shows only what it has. */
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

/** In her own order, buttons move the book earlier or later (the first book cannot go earlier). */
export const Reorderable = meta.story({
  args: {
    reorder: { canMoveEarlier: false, canMoveLater: true, onMove: fn() },
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Mover para trás|Move earlier/ }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: /Mover para a frente|Move later/ }),
    ).toBeEnabled();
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

/** Choosing a move calls the handler with the direction. */
export const MovesLater = meta.story({
  tags: ["!dev"],
  args: { reorder: { canMoveEarlier: true, canMoveLater: true, onMove: fn() } },
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Mover para a frente|Move later/ }),
    );
    await expect(args.reorder?.onMove).toHaveBeenCalledWith(1);
  },
});
