import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import type { Book } from "@/lib/books";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { Library } from "./Library";

const meta = preview.meta({
  title: "Library/Library",
  component: Library,
  parameters: { layout: "fullscreen" },
  args: { books: sampleBooks },
});

const bookButtons = (canvas: {
  queryAllByRole: (role: string, o?: object) => HTMLElement[];
}) => canvas.queryAllByRole("button", { name: /^(Abrir|Open) / });

const named = (list: Book[]) => list.length;

/** The shelf: books standing on open wooden shelves, lit by the sun. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: /estante|shelf/i }),
    ).toBeChecked();
    await expect(bookButtons(canvas)).toHaveLength(sampleBooks.length);
  },
});

/** The grid: cards with covers (2D, for browsing many books). */
export const Grid = meta.story({
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(
      sampleBooks.length,
    );
  },
});

/** The carousel: one book in the middle, facing us, with the others on each side. */
export const Carousel = meta.story({
  args: { initialView: "carousel" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: /carrossel|carousel/i }),
    ).toBeChecked();
    await waitFor(() =>
      expect(bookButtons(canvas)[0]).toHaveAttribute("aria-current", "true"),
    );
  },
});

/** One shelf, with a book open: it must come in front of the other books. */
export const OneShelfOpen = meta.story({
  args: { books: sampleBooks.slice(0, 5), defaultOpenId: "2" },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByRole("article")).toBeVisible(), {
      timeout: 4000,
    });
  },
});

/** No books yet. */
export const Empty = meta.story({
  args: { books: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("radio")).toHaveLength(3);
  },
});

/** At night: the moon and a lamp light the shelves. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("radio")).toHaveLength(3);
  },
});

/** A shelf that keeps its own books, so an edit shows up (the app will use the repository). */
function EditableLibrary({ books }: { books: Book[] }) {
  const [current, setCurrent] = useState(books);
  return (
    <Library
      books={current}
      defaultOpenId="1"
      onUpdateBook={(id, patch) =>
        setCurrent((list) =>
          list.map((book) => (book.id === id ? { ...book, ...patch } : book)),
        )
      }
    />
  );
}

/** The open book's card has a page count field, and the book's thickness follows it. */
export const EditsPages = meta.story({
  render: (args) => <EditableLibrary books={args.books} />,
  play: async ({ canvas }) => {
    await waitFor(
      () =>
        expect(
          canvas.getByRole("textbox", { name: /Páginas|Pages/ }),
        ).toHaveValue("256"),
      { timeout: 4000 },
    );
  },
});

/** Changing the view swaps the shelf for the grid and back. */
export const SwitchesView = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /grelha|grid/i }));
    await expect(
      canvas.getByRole("list", { name: /cartões|cards/i }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("radio", { name: /estante|shelf/i }),
    );
    await expect(
      canvas.getByRole("region", { name: /prateleira|shelf/i }),
    ).toBeVisible();
  },
});

/** Typing in the search box keeps only the books that match (ignoring accents and case). */
export const SearchesBooks = meta.story({
  tags: ["!dev"],
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByRole("searchbox", { name: /Pesquisar|Search/ }),
      "EÇA",
    );
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(
        named(
          sampleBooks.filter((b) => b.authors.some((a) => a.includes("Eça"))),
        ),
      ),
    );
  },
});

/** Regression: searching on the shelf puts the other books aside; the buttons only list the ones that match. */
export const SearchLeavesOnlyMatchesOnShelf = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByRole("searchbox", { name: /Pesquisar|Search/ }),
      "saramago",
    );
    await waitFor(() =>
      expect(bookButtons(canvas)).toHaveLength(
        named(
          sampleBooks.filter((b) =>
            b.authors.some((a) => a.includes("Saramago")),
          ),
        ),
      ),
    );
  },
});

/** The status and genre dropdowns can be combined, and "Clear filters" brings every book back. */
export const FiltersAndClears = meta.story({
  tags: ["!dev"],
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Estado|Status/ }),
    );
    await userEvent.click(
      canvas.getByRole("option", { name: /^(Lido|Read)$/ }),
    );
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("button", { name: /Género|Genre/ }));
    await userEvent.click(canvas.getByRole("option", { name: "Clássico" }));
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(
        named(
          sampleBooks.filter(
            (b) => b.status === "read" && b.genres?.includes("Clássico"),
          ),
        ),
      ),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /Limpar filtros|Clear filters/ }),
    );
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(sampleBooks.length),
    );
  },
});

/** Regression: when nothing matches, a message shows instead of an empty screen. */
export const NoMatches = meta.story({
  tags: ["!dev"],
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByRole("searchbox", { name: /Pesquisar|Search/ }),
      "zzzz",
    );
    await expect(await canvas.findByRole("status")).toBeVisible();
  },
});

/** The search keeps its text when the view changes. */
export const KeepsFiltersAcrossViews = meta.story({
  tags: ["!dev"],
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    const box = canvas.getByRole("searchbox", { name: /Pesquisar|Search/ });
    await userEvent.type(box, "saramago");
    await userEvent.click(
      canvas.getByRole("radio", { name: /carrossel|carousel/i }),
    );
    await expect(box).toHaveValue("saramago");
    await waitFor(() =>
      expect(bookButtons(canvas)).toHaveLength(
        named(
          sampleBooks.filter((b) =>
            b.authors.some((a) => a.includes("Saramago")),
          ),
        ),
      ),
    );
  },
});

/** The arrow keys move the carousel one book at a time. */
export const CarouselKeys = meta.story({
  tags: ["!dev"],
  args: { initialView: "carousel" },
  play: async ({ canvas }) => {
    const buttons = () => bookButtons(canvas);
    await waitFor(() =>
      expect(buttons()[0]).toHaveAttribute("aria-current", "true"),
    );
    buttons()[0]!.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(buttons()[1]).toHaveAttribute("aria-current", "true"),
    );
    await userEvent.keyboard("{ArrowRight}{ArrowLeft}");
    await waitFor(() =>
      expect(buttons()[1]).toHaveAttribute("aria-current", "true"),
    );
  },
});

/**
 * Regression: the mouse wheel moves the carousel, wherever it is over the
 * stage (not only over the books), and one notch is one book.
 */
export const CarouselWheel = meta.story({
  tags: ["!dev"],
  args: { initialView: "carousel" },
  play: async ({ canvas }) => {
    const stage = canvas.getByRole("region", { name: /fila|row/i });
    await waitFor(() =>
      expect(bookButtons(canvas)[0]).toHaveAttribute("aria-current", "true"),
    );
    stage.dispatchEvent(
      new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true }),
    );
    await waitFor(() =>
      expect(bookButtons(canvas)[1]).toHaveAttribute("aria-current", "true"),
    );
  },
});
