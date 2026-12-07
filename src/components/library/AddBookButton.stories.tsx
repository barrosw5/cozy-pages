import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { AddBookButton } from "./AddBookButton";

const meta = preview.meta({
  title: "Library/AddBookButton",
  component: AddBookButton,
  args: { onClick: fn() },
});

/** A round plus, named "Add a book" for screen readers. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Adicionar um livro|Add a book/ }),
    ).toBeVisible();
  },
});

/** Pressing it asks the page to open the form. */
export const Presses = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button"));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
