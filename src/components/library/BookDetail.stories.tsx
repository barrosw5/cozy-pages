import { expect, userEvent, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { BookDetail } from "./BookDetail";

const book = sampleBooks[1]!;

const meta = preview.meta({
  title: "Library/BookDetail",
  component: BookDetail,
  args: { book, onClose: () => {} },
});

/** Read-only: the page count is part of the text. */
export const ReadOnly = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("article")).toBeVisible();
    await expect(canvas.queryByRole("textbox")).toBeNull();
  },
});

/** Editable: the page count is a field. */
export const Editable = meta.story({
  args: { onUpdate: fn() },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: /Páginas|Pages/ }),
    ).toHaveValue("440");
  },
});

/** A book with no page count yet: the field is empty. */
export const NoPages = meta.story({
  args: { book: sampleBooks[11]!, onUpdate: fn() },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: /Páginas|Pages/ }),
    ).toHaveValue("");
  },
});

/** At night. */
export const Night = meta.story({
  args: { onUpdate: fn() },
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("article")).toBeVisible();
  },
});

/** A valid number is saved when the field loses focus. */
export const SavesPages = meta.story({
  tags: ["!dev"],
  args: { onUpdate: fn() },
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole("textbox", { name: /Páginas|Pages/ });
    await userEvent.clear(field);
    await userEvent.type(field, "900");
    await userEvent.tab();
    await expect(args.onUpdate).toHaveBeenCalledWith({ pageCount: 900 });
  },
});

/** Regression: text that is not a page count is refused, shows an error and saves nothing. */
export const RefusesBadPages = meta.story({
  tags: ["!dev"],
  args: { onUpdate: fn() },
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole("textbox", { name: /Páginas|Pages/ });
    await userEvent.clear(field);
    await userEvent.type(field, "abc{Enter}");
    await expect(canvas.getByRole("alert")).toBeVisible();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(args.onUpdate).not.toHaveBeenCalled();
  },
});

/** Emptying the field removes the page count. */
export const ClearsPages = meta.story({
  tags: ["!dev"],
  args: { onUpdate: fn() },
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole("textbox", { name: /Páginas|Pages/ });
    await userEvent.clear(field);
    await userEvent.tab();
    await expect(args.onUpdate).toHaveBeenCalledWith({ pageCount: undefined });
  },
});
