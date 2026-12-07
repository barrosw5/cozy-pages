import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { EditBookDialog } from "./EditBookDialog";

const book = { ...sampleBooks[0]!, coverUrl: undefined };

const meta = preview.meta({
  title: "Book/EditBookDialog",
  component: EditBookDialog,
  parameters: { layout: "fullscreen" },
  args: {
    book,
    seriesTools: { series: [], books: sampleBooks, onCreate: () => null },
    onSave: fn(),
    onDelete: fn(),
    onReread: fn(),
    onClose: fn(),
  },
});

/** The sheet is the dialog; its content is in it, not in the canvas. */
const sheet = (canvasElement: HTMLElement) =>
  within(canvasElement.querySelector("dialog[open]") as HTMLElement);

/** The form of the book in a sheet: "Save changes" and "Cancel" pinned at the bottom, "Delete book" at the right. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const d = sheet(canvasElement);
    await expect(
      d.getByRole("textbox", { name: /^(Título|Title)$/ }),
    ).toHaveValue(book.title);
    const save = d.getByRole("button", {
      name: /Guardar alterações|Save changes/,
    });
    const remove = d.getByRole("button", { name: /Apagar livro|Delete book/ });
    // The delete button is at the right of the pinned buttons.
    await expect(remove.getBoundingClientRect().left).toBeGreaterThan(
      save.getBoundingClientRect().right,
    );
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Regression: the buttons are pinned under the sheet's single scrolling area (there were two scrollbars, and the buttons scrolled away). */
export const OneScrollAreaAndPinnedButtons = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement }) => {
    const dialog = canvasElement.querySelector("dialog[open]") as HTMLElement;
    const scrollers = [...dialog.querySelectorAll<HTMLElement>("*")].filter(
      (element) => {
        const overflow = getComputedStyle(element).overflowY;
        // (A text box scrolls its own text; that is not a second scrollbar for the sheet.)
        return (
          element.tagName !== "TEXTAREA" &&
          (overflow === "auto" || overflow === "scroll")
        );
      },
    );
    await expect(scrollers).toHaveLength(1);
    const save = within(dialog).getByRole("button", {
      name: /Guardar alterações|Save changes/,
    });
    // The footer is outside the scrolling body, so it never scrolls with the fields.
    await expect(scrollers[0]!.contains(save)).toBe(false);
  },
});

/** The sheet rises from the bottom edge: it touches the bottom of the screen and is round only at the top. */
export const RisesFromTheBottom = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement }) => {
    const dialog = canvasElement.querySelector("dialog[open]") as HTMLElement;
    const style = getComputedStyle(dialog);
    await waitFor(() =>
      expect(dialog.getBoundingClientRect().bottom).toBeCloseTo(
        window.innerHeight,
        0,
      ),
    );
    await expect(parseFloat(style.borderTopLeftRadius)).toBeGreaterThan(8);
    await expect(parseFloat(style.borderBottomLeftRadius)).toBe(0);
    await expect(parseFloat(style.borderBottomRightRadius)).toBe(0);
  },
});

/** Saving sends the checked data and closes the sheet. */
export const Saves = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    await userEvent.click(
      sheet(canvasElement).getByRole("button", {
        name: /Guardar alterações|Save changes/,
      }),
    );
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: book.title }),
    );
    await waitFor(() => expect(args.onClose).toHaveBeenCalledTimes(1));
  },
});

/** Cancel closes without saving. */
export const Cancels = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    await userEvent.click(
      sheet(canvasElement).getByRole("button", { name: /Cancelar|Cancel/ }),
    );
    await waitFor(() => expect(args.onClose).toHaveBeenCalledTimes(1));
    await expect(args.onSave).not.toHaveBeenCalled();
  },
});

/** Deleting asks first, in a small alert; only "Yes, delete" deletes and closes the sheet. */
export const DeletesAfterAsking = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    const d = sheet(canvasElement);
    await userEvent.click(
      d.getByRole("button", { name: /Apagar livro|Delete book/ }),
    );
    await expect(
      within(canvasElement).getByRole("alertdialog"),
    ).toHaveTextContent(book.title);
    await expect(args.onDelete).not.toHaveBeenCalled();
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: /Manter|Keep it/ }),
    );
    await expect(args.onDelete).not.toHaveBeenCalled();
    await userEvent.click(
      d.getByRole("button", { name: /Apagar livro|Delete book/ }),
    );
    await userEvent.click(
      within(canvasElement).getByRole("button", {
        name: /Sim, apagar|Yes, delete/,
      }),
    );
    await expect(args.onDelete).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(args.onClose).toHaveBeenCalledTimes(1));
  },
});
