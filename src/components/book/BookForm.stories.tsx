import { expect, fn, userEvent, waitFor, within } from "storybook/test";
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

/** Editing a book: the fields show what the book has. */
export const Editing = meta.story({
  args: { initial: bookToFormValues(sampleBooks[0]!) },
  play: async ({ canvas }) => {
    await expect(title(canvas)).toHaveValue("Dom Casmurro");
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

/** A volume that is not a number is flagged, and the flag goes away when she fixes it. */
export const FlagsAWrongVolume = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.type(title(canvas), "Ulysses");
    const volume = canvas.getByRole("textbox", { name: /Número|Number/ });
    await userEvent.type(volume, "abc");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(volume).toHaveAttribute("aria-invalid", "true");
    await expect(args.onSave).not.toHaveBeenCalled();
    await userEvent.clear(volume);
    await userEvent.type(volume, "2");
    await waitFor(() =>
      expect(volume).toHaveAttribute("aria-invalid", "false"),
    );
  },
});

/** A valid form sends the checked data. */
export const SavesABook = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.type(title(canvas), "Ulysses");
    await userEvent.type(
      canvas.getByRole("textbox", { name: /^(Autor|Author)$/ }),
      "James Joyce",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Ulysses", authors: ["James Joyce"] }),
    );
  },
});

/** The publisher and the number of pages are fields of their own, and a read book can be dated by the year alone. */
export const SavesPublisherPagesAndAYear = meta.story({
  tags: ["!dev"],
  args: { initial: { ...EMPTY_BOOK_FORM, status: "read" } },
  play: async ({ canvas, args }) => {
    await userEvent.type(title(canvas), "Ulysses");
    await userEvent.type(
      canvas.getByRole("textbox", { name: /^(Editora|Publisher)$/ }),
      "Relógio d'Água",
    );
    await userEvent.type(
      canvas.getByRole("textbox", { name: /^(Páginas|Pages)$/ }),
      "730",
    );
    const finished = canvas.getByRole("group", {
      name: /Acabei de ler|Finished reading/,
    });
    await userEvent.click(
      within(finished).getByRole("button", { name: /^(Ano|Year):/ }),
    );
    await userEvent.click(
      await within(finished).findByRole("option", { name: "2024" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Ulysses",
        publisher: "Relógio d'Água",
        pageCount: 730,
        finishedAt: "2024",
      }),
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

/** Regression: fields the form does not show (ISBN, synopsis), and the ones it does, are kept as they were when she edits and saves. */
export const KeepsTheHiddenFields = meta.story({
  tags: ["!dev"],
  // The sample covers are local files, which a real cover address would not be.
  args: {
    initial: bookToFormValues({
      ...sampleBooks[0]!,
      coverUrl: undefined,
      isbn: "9780141439518",
      pageCount: 256,
      publisher: "Penguin",
      synopsis: "A story.",
    }),
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        isbn: "9780141439518",
        pageCount: 256,
        publisher: "Penguin",
        synopsis: "A story.",
      }),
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
      canvas.getByRole("button", { name: /^(Coleção|Collection):/ }),
    ).toHaveTextContent(/Nenhuma|None/);
  },
});
