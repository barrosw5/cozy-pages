import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { bookToFormValues, EMPTY_BOOK_FORM } from "@/lib/bookForm";
import { sampleBooks } from "../fixtures/books";
import { BookPreview } from "./BookPreview";

const meta = preview.meta({
  title: "Book/BookPreview",
  component: BookPreview,
  args: { values: EMPTY_BOOK_FORM },
});

/** A new book: a plain cover that says "Untitled". */
export const Empty = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("figure")).toBeVisible();
    await expect(
      canvas.getAllByText(/Sem título|Untitled/).length,
    ).toBeGreaterThan(0);
  },
});

/** A book being typed: its title, author and pages are on the cover and the spine. */
export const Typed = meta.story({
  args: {
    values: {
      ...EMPTY_BOOK_FORM,
      title: "Pride and Prejudice",
      authors: "Jane Austen",
      pages: "435",
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("Pride and Prejudice").length).toBe(2);
  },
});

/** A book with a cover picture, and a long one: the spine is thicker. */
export const WithCover = meta.story({
  args: {
    values: {
      ...bookToFormValues({ ...sampleBooks[0]!, coverUrl: undefined }),
      coverImage:
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==",
      pages: "900",
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("figure")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: {
    values: {
      ...EMPTY_BOOK_FORM,
      title: "Os Maias",
      authors: "Eça de Queirós",
      pages: "720",
    },
  },
});
