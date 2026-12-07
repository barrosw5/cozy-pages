import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DeleteBook } from "./DeleteBook";

const meta = preview.meta({
  title: "Book/DeleteBook",
  component: DeleteBook,
  args: { title: "Dom Casmurro", onDelete: fn() },
});

/** Only the button, until she asks to delete. */
export const Idle = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Apagar livro|Delete book/ }),
    ).toBeVisible();
  },
});

/** Asking: the question names the book. */
export const Asking = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Apagar livro|Delete book/ }),
    );
    await expect(canvas.getByRole("alertdialog")).toHaveTextContent(
      "Dom Casmurro",
    );
    await expect(args.onDelete).not.toHaveBeenCalled();
  },
});

/** "Keep it" goes back and deletes nothing. */
export const KeepsTheBook = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Apagar livro|Delete book/ }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /Manter|Keep it/ }),
    );
    await expect(canvas.queryByRole("alertdialog")).toBeNull();
    await expect(args.onDelete).not.toHaveBeenCalled();
  },
});

/** Confirming deletes. */
export const DeletesTheBook = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Apagar livro|Delete book/ }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /Sim, apagar|Yes, delete/ }),
    );
    await expect(args.onDelete).toHaveBeenCalled();
  },
});
