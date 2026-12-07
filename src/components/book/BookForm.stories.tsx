import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { bookToFormValues, EMPTY_BOOK_FORM } from "@/lib/bookForm";
import { sampleBooks } from "../fixtures/books";
import { useBookForm } from "@/hooks/useBookForm";
import { BookFields, BookForm } from "./BookForm";

const meta = preview.meta({
  title: "Book/BookForm",
  component: BookForm,
  args: {
    initial: EMPTY_BOOK_FORM,
    submitLabel: "Save",
    onSave: fn(),
    onCancel: fn(),
  },
});

const title = (canvas: { getByRole: (r: string, o?: object) => HTMLElement }) =>
  canvas.getByRole("textbox", { name: /Título|Title/ });

/** A new book: only the status is filled in. */
export const New = meta.story({
  play: async ({ canvas }) => {
    await expect(title(canvas)).toHaveValue("");
  },
});

/** Editing a book: every field shows what the book has. */
export const Editing = meta.story({
  args: { initial: bookToFormValues(sampleBooks[0]!) },
  play: async ({ canvas }) => {
    await expect(title(canvas)).toHaveValue("Dom Casmurro");
    await expect(
      canvas.getByRole("textbox", { name: /Sinopse|Synopsis/ }),
    ).not.toHaveValue("");
  },
});

/** Saving without a title says so and saves nothing. */
export const NeedsATitle = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(await canvas.findByRole("alert")).toBeVisible();
    await expect(title(canvas)).toHaveAttribute("aria-invalid", "true");
    await expect(args.onSave).not.toHaveBeenCalled();
  },
});

/** A wrong year is flagged, and the flag goes away when she fixes it. */
export const FlagsAWrongYear = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.type(title(canvas), "Ulysses");
    const year = canvas.getByRole("textbox", { name: /Ano|Year/ });
    await userEvent.type(year, "abc");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(year).toHaveAttribute("aria-invalid", "true");
    await expect(args.onSave).not.toHaveBeenCalled();
    await userEvent.clear(year);
    await userEvent.type(year, "1922");
    await waitFor(() => expect(year).toHaveAttribute("aria-invalid", "false"));
  },
});

/** A valid form sends the checked data. */
export const SavesABook = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.type(title(canvas), "Ulysses");
    await userEvent.type(
      canvas.getByRole("textbox", { name: /Autores|Authors/ }),
      "James Joyce",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Ulysses", authors: ["James Joyce"] }),
    );
  },
});

/** Cancel does not save. */
export const Cancels = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Cancelar|Cancel/ }),
    );
    await expect(args.onCancel).toHaveBeenCalled();
    await expect(args.onSave).not.toHaveBeenCalled();
  },
});

/** Regression: text that is not a page count is refused, shows an error and saves nothing. */
export const RefusesBadPages = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.type(title(canvas), "Ulysses");
    const pages = canvas.getByRole("textbox", { name: /Páginas|Pages/ });
    await userEvent.type(pages, "abc");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(await canvas.findByRole("alert")).toBeVisible();
    await expect(pages).toHaveAttribute("aria-invalid", "true");
    await expect(args.onSave).not.toHaveBeenCalled();
  },
});

/** Emptying the page count removes it from the book. */
export const ClearsPages = meta.story({
  tags: ["!dev"],
  // The sample covers are local files, which a real cover address would not be.
  args: {
    initial: bookToFormValues({ ...sampleBooks[0]!, coverUrl: undefined }),
  },
  play: async ({ canvas, args }) => {
    await userEvent.clear(
      canvas.getByRole("textbox", { name: /Páginas|Pages/ }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({ pageCount: undefined }),
    );
  },
});

/** Stands for the add page: a form with a button that picks another book from a list, as "Choose" does. */
function ChoosingHarness() {
  const form = useBookForm(
    {
      ...EMPTY_BOOK_FORM,
      title: "Old book",
      notes: "Old notes",
      seriesId: "sold",
    },
    () => {},
  );
  return (
    <>
      <button
        type="button"
        onClick={() =>
          form.replace({
            ...EMPTY_BOOK_FORM,
            title: "Chosen book",
            authors: "Ana",
          })
        }
      >
        Choose another
      </button>
      <BookFields form={form} submitLabel="Save" onCancel={() => {}} />
    </>
  );
}

/** Regression: choosing a book from the list replaces everything in the form; nothing of the previous book stays (it used to be filled in only where the form was empty, so choosing did nothing). */
export const ChoosingReplacesEverything = meta.story({
  tags: ["!dev"],
  render: () => <ChoosingHarness />,
  play: async ({ canvas }) => {
    await expect(title(canvas)).toHaveValue("Old book");
    await userEvent.click(
      canvas.getByRole("button", { name: "Choose another" }),
    );
    await expect(title(canvas)).toHaveValue("Chosen book");
    await expect(
      canvas.getByRole("textbox", { name: /notas|notes/i }),
    ).toHaveValue("");
    await expect(
      canvas.getByRole("combobox", { name: /^(Série|Series)$/ }),
    ).toHaveValue("");
  },
});
