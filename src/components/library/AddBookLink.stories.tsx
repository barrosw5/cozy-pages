import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { AddBookLink } from "./AddBookLink";

const meta = preview.meta({
  title: "Library/AddBookLink",
  component: AddBookLink,
});

/** The main button of the top bar. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: /Adicionar um livro|Add a book/ }),
    ).toHaveAttribute("href", expect.stringContaining("/books/new"));
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
