import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { BookDialog } from "./BookDialog";

const meta = preview.meta({
  title: "Library/BookDialog",
  component: BookDialog,
  parameters: { layout: "fullscreen" },
  args: { book: sampleBooks[0]!, onClose: fn(), onStatus: fn() },
});

const open = (el: HTMLElement) => el.querySelector("dialog[open]");

/** The cover on the left and the card on the right, over a dimmed page. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(open(canvasElement)).toBeTruthy());
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(open(canvasElement)).toBeTruthy());
  },
});

/** A book with no cover image. */
export const NoCover = meta.story({
  args: { book: sampleBooks[11]! },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(open(canvasElement)).toBeTruthy());
  },
});

/** The Close button closes the dialog and tells the page. */
export const ClosesWithTheButton = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, canvasElement, args }) => {
    await waitFor(() => expect(open(canvasElement)).toBeTruthy());
    await userEvent.click(canvas.getByRole("button", { name: /Fechar|Close/ }));
    // The dialog tells the page from its `close` event, a moment after it closes.
    await waitFor(() => expect(args.onClose).toHaveBeenCalled(), {
      timeout: 5000,
    });
    await expect(open(canvasElement)).toBeNull();
  },
});
