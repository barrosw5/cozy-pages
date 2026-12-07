import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { BookFinder } from "./BookFinder";

const meta = preview.meta({
  title: "Book/BookFinder",
  component: BookFinder,
  args: {
    onFound: fn(),
    onChoose: fn(),
    onPickCover: fn(),
    onWishlist: fn(() => "added" as const),
  },
});

/** Finding by name comes first. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: /Pelo nome|By name/ }),
    ).toBeChecked();
    await expect(
      canvas.getByRole("searchbox", {
        name: /Título ou autor|Title or author/,
      }),
    ).toBeVisible();
  },
});

/** The switch changes to the ISBN. */
export const SwitchesToIsbn = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /ISBN|barcode/ }));
    await expect(
      canvas.getByRole("textbox", {
        name: /ISBN para procurar|ISBN to look up/,
      }),
    ).toBeVisible();
  },
});
