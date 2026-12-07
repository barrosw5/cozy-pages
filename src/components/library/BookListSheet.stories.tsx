import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { readBooks, sampleBooks } from "../fixtures/books";
import { BookListSheet } from "./BookListSheet";

const meta = preview.meta({
  title: "Library/BookListSheet",
  component: BookListSheet,
  parameters: { layout: "padded" },
  args: {
    books: [
      ...sampleBooks.filter((book) => book.status === "owned").slice(0, 3),
      ...readBooks,
    ],
    onOpen: fn(),
    emptyMessage: "Nothing here",
  },
});

/** A row for each book. */
export const Default = meta.story({
  play: async ({ canvas, args }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(
      args.books.length,
    );
  },
});

/** Only a book she has read shows its dates and rating. */
export const DatesOnlyForReadBooks = meta.story({
  play: async ({ canvas }) => {
    const read = within(
      canvas.getAllByText("Quincas Borba")[0]!.closest("li") as HTMLElement,
    );
    await expect(read.getByRole("img")).toBeVisible();
    await expect(read.getByText(/2026/)).toBeVisible();
    const unread = sampleBooks.find((book) => book.status === "owned")!;
    const other = within(
      canvas.getAllByText(unread.title)[0]!.closest("li") as HTMLElement,
    );
    await expect(other.queryByRole("img")).toBeNull();
  },
});

/** A book with a change the server has not accepted yet says so. */
export const NotSynced = meta.story({
  args: {
    pendingIds: new Set([
      sampleBooks.find((book) => book.status === "owned")!.id,
    ]),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/Ainda não sincronizado|Not synced/),
    ).toBeVisible();
  },
});

/** A book of a collection shows its name and number. */
export const WithACollection = meta.story({
  args: {
    books: [{ ...sampleBooks[0]!, seriesId: "d", volume: 2 }],
    seriesNames: new Map([["d", "Dune"]]),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Dune.*2/)).toBeVisible();
  },
});

/** No book to show. */
export const Empty = meta.story({
  args: { books: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Nothing here");
  },
});

/** Choosing a row opens the book. */
export const Opens = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Quincas Borba/ }),
    );
    await expect(args.onOpen).toHaveBeenCalledWith("r1");
  },
});
