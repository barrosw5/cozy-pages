import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { AddBookDialog } from "./AddBookDialog";

const meta = preview.meta({
  title: "Book/AddBookDialog",
  component: AddBookDialog,
  parameters: { layout: "fullscreen" },
  args: {
    books: sampleBooks,
    demo: false,
    add: fn(() => "new-id"),
    update: fn(),
    series: [],
    saveSeries: fn(() => null),
    onClose: fn(),
  },
});

/** The dialog is a modal over the page; its content is in the dialog, not in the canvas. */
const dialog = (canvasElement: HTMLElement) =>
  within(canvasElement.querySelector("dialog[open]") as HTMLElement);

/** "Register book": find the book first, then the fields she keeps. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const d = dialog(canvasElement);
    await expect(
      d.getByRole("searchbox", { name: /Título ou autor|Title or author/ }),
    ).toBeVisible();
    await expect(
      d.getByRole("textbox", { name: /Título|Title/ }),
    ).toBeVisible();
    await expect(
      d.getByRole("button", { name: /Estado|Status/ }),
    ).toBeVisible();
    await expect(d.getByRole("button", { name: /Tipo|Type/ })).toBeVisible();
  },
});

/** Regression: the sheet has a single scrolling area (there were two scrollbars at once, one for the search results and one for the sheet), and its buttons are pinned under it. */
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
    await expect(
      scrollers[0]!.contains(
        within(dialog).getByRole("button", { name: /^(Adicionar|Add)/ }),
      ),
    ).toBe(false);
  },
});

/** Regression: the search forms are not inside the book's form (a form inside a form is invalid HTML; Enter in the search box reloaded the page). */
export const NoFormInsideAForm = meta.story({
  play: async ({ canvasElement }) => {
    const dialog = canvasElement.querySelector("dialog[open]")!;
    await expect(dialog.querySelectorAll("form form")).toHaveLength(0);
    await expect(dialog.querySelectorAll("form").length).toBeGreaterThan(1);
  },
});

/** Saving a book adds it and closes the dialog. */
export const SavesABook = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    const d = dialog(canvasElement);
    await userEvent.type(
      d.getByRole("textbox", { name: /^(Título|Title)$/ }),
      "Ulysses",
    );
    await userEvent.click(d.getByRole("button", { name: /^(Adicionar|Add)/ }));
    await waitFor(() =>
      expect(args.add).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Ulysses", status: "owned" }),
      ),
    );
    await expect(args.onClose).toHaveBeenCalled();
  },
});

/** A book she already has is flagged before she saves it. */
export const WarnsAboutADuplicate = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement }) => {
    const d = dialog(canvasElement);
    await userEvent.type(
      d.getByRole("textbox", { name: /^(Título|Title)$/ }),
      sampleBooks[0]!.title,
    );
    await userEvent.type(
      d.getByRole("textbox", { name: /^(Autor|Author)$/ }),
      sampleBooks[0]!.authors[0]!,
    );
    await expect(await d.findByRole("alert")).toBeVisible();
  },
});

/** Cancel closes without adding. */
export const Cancels = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    await userEvent.click(
      dialog(canvasElement).getByRole("button", { name: /Cancelar|Cancel/ }),
    );
    await expect(args.onClose).toHaveBeenCalled();
    await expect(args.add).not.toHaveBeenCalled();
  },
});
