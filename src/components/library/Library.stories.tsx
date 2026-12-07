import { useState, type ComponentProps } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { positionForShelfMove } from "@/lib/sortBooks";
import type { Book } from "@/lib/books";
import preview from "../../../.storybook/preview";
import { SignOutButton } from "../auth/SignOutButton";
import { LanguageToggle } from "../shared/LanguageToggle";
import { signedInState, withAuth } from "../fixtures/auth";
import { sampleBooks } from "../fixtures/books";
import { AddBookLink } from "./AddBookLink";
import { BackupLink } from "./BackupLink";
import { StatsLink } from "./StatsLink";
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

/** The wishlist is kept apart: the library shows only the other books until its status is chosen. */
const shelf = sampleBooks.filter((book) => book.status !== "wishlist");
const wishlist = sampleBooks.filter((book) => book.status === "wishlist");

/** The shelf: books standing on open wooden shelves, lit by the sun. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: /estante|shelf/i }),
    ).toBeChecked();
    await expect(bookButtons(canvas)).toHaveLength(shelf.length);
  },
});

/** The grid: cards with covers (2D, for browsing many books). */
export const Grid = meta.story({
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(shelf.length);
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
      timeout: 30000,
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

/** A library that keeps its own books, so an edit shows up (the app uses the repository). */
function EditableLibrary({
  books,
  ...rest
}: { books: Book[] } & Partial<ComponentProps<typeof Library>>) {
  const [current, setCurrent] = useState(books);
  return (
    <Library
      {...rest}
      books={current}
      onUpdateBook={(id, patch) =>
        setCurrent((list) =>
          list.map((book) => (book.id === id ? { ...book, ...patch } : book)),
        )
      }
      onMoveBook={(id, toIndex) =>
        setCurrent((list) => {
          const position = positionForShelfMove(list, id, toIndex);
          return position === null
            ? list
            : list.map((book) =>
                book.id === id ? { ...book, position } : book,
              );
        })
      }
    />
  );
}

/** The open book's card has a rating, a synopsis and a link to the book's page. */
export const CardOnTheShelf = meta.story({
  args: { defaultOpenId: "1" },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByRole("article")).toBeVisible(), {
      timeout: 30000,
    });
    await expect(
      canvas.getByRole("link", { name: /Ver detalhes|See details/ }),
    ).toHaveAttribute("href", expect.stringContaining("/books/1"));
  },
});

/** A book with a change the server has not accepted yet says so on its card. */
export const NotSyncedYet = meta.story({
  args: { defaultOpenId: "1", pendingIds: new Set(["1"]) },
  play: async ({ canvas }) => {
    await waitFor(
      () =>
        expect(
          canvas.getByText(/Ainda não sincronizado|Not synced yet/),
        ).toBeVisible(),
      { timeout: 30000 },
    );
  },
});

/** In the grid, choosing a card opens the cover and the card in a dialog. */
export const GridOpensTheBook = meta.story({
  tags: ["!dev"],
  args: { initialView: "grid" },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Dom Casmurro/ }));
    const dialog = within(
      await waitFor(() => {
        const found = canvasElement.querySelector("dialog[open]");
        expect(found).toBeTruthy();
        return found as HTMLElement;
      }),
    );
    await expect(dialog.getByRole("article")).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: /Ver detalhes|See details/ }),
    ).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: /Fechar|Close/ }));
    await waitFor(() =>
      expect(canvasElement.querySelector("dialog[open]")).toBeNull(),
    );
  },
});

/** Changing the status in the card changes the book. */
export const ChangesStatus = meta.story({
  tags: ["!dev"],
  render: (args) => <EditableLibrary books={args.books} defaultOpenId="1" />,
  play: async ({ canvas }) => {
    const owned = await waitFor(
      () => canvas.getByRole("radio", { name: /Tenho|Owned/ }),
      { timeout: 30000 },
    );
    await userEvent.click(owned);
    await expect(owned).toBeChecked();
  },
});

/** The titles of the cards in the grid, in order. */
const gridTitles = (canvas: ReturnType<typeof within>) =>
  within(canvas.getByRole("list", { name: /cartões|cards/i }))
    .getAllByRole("heading", { level: 3 })
    .map((h) => h.textContent);

/** In her own order, a hint says how to move books. */
export const ReorderHint = meta.story({
  render: (args) => <EditableLibrary books={args.books} initialView="grid" />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/Arrasta um livro|Drag a book/),
    ).toBeVisible();
  },
});

/** Dragging a card onto another puts it in that place. */
export const DragsACard = meta.story({
  tags: ["!dev"],
  render: (args) => <EditableLibrary books={args.books} initialView="grid" />,
  play: async ({ canvas }) => {
    const before = gridTitles(canvas);
    const cards = within(
      canvas.getByRole("list", { name: /cartões|cards/i }),
    ).getAllByRole("listitem");
    const from = cards[0]!.getBoundingClientRect();
    const to = cards[2]!.getBoundingClientRect();
    const fromAt = { x: from.x + from.width / 2, y: from.y + 40 };
    const toAt = { x: to.x + to.width / 2, y: to.y + 40 };
    await userEvent.pointer([
      {
        keys: "[MouseLeft>]",
        target: cards[0]!,
        coords: { clientX: fromAt.x, clientY: fromAt.y },
      },
      { coords: { clientX: fromAt.x + 20, clientY: fromAt.y + 20 } },
      { coords: { clientX: toAt.x, clientY: toAt.y } },
      { keys: "[/MouseLeft]", coords: { clientX: toAt.x, clientY: toAt.y } },
    ]);
    await waitFor(() => expect(gridTitles(canvas)[2]).toBe(before[0]));
    await expect(gridTitles(canvas)[0]).toBe(before[1]);
  },
});

/** A press that barely moves is a click: it opens the book and does not move it. */
export const ClickDoesNotMove = meta.story({
  tags: ["!dev"],
  render: (args) => <EditableLibrary books={args.books} initialView="grid" />,
  play: async ({ canvas, canvasElement }) => {
    const before = gridTitles(canvas);
    await userEvent.click(
      canvas.getAllByRole("heading", { level: 3 })[0]!.querySelector("button")!,
    );
    await waitFor(() =>
      expect(canvasElement.querySelector("dialog[open]")).toBeTruthy(),
    );
    await expect(gridTitles(canvas)).toEqual(before);
  },
});

/** Alt and the arrow keys move the book that has focus, and say so. */
export const MovesWithTheKeyboard = meta.story({
  tags: ["!dev"],
  render: (args) => <EditableLibrary books={args.books} initialView="grid" />,
  play: async ({ canvas }) => {
    const before = gridTitles(canvas);
    canvas
      .getAllByRole("heading", { level: 3 })[0]!
      .querySelector("button")!
      .focus();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await waitFor(() => expect(gridTitles(canvas)[1]).toBe(before[0]));
    await expect(canvas.getByRole("status")).toHaveTextContent(
      /passou para a posição 2|moved to position 2/,
    );
  },
});

/** Sorting by anything but her own order turns dragging off. */
export const NoHintWhenSorted = meta.story({
  tags: ["!dev"],
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Ordenar por|Sort by/ }),
    );
    await userEvent.click(canvas.getByRole("option", { name: /Título|Title/ }));
    await expect(canvas.queryByText(/Arrasta um livro|Drag a book/)).toBeNull();
  },
});

/** Sorting by title puts the books in alphabetical order and hides the move buttons. */
export const SortsByTitle = meta.story({
  tags: ["!dev"],
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Ordenar por|Sort by/ }),
    );
    await userEvent.click(canvas.getByRole("option", { name: /Título|Title/ }));
    const names = within(canvas.getByRole("list", { name: /cartões|cards/i }))
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent ?? "");
    const sorted = [...names].sort((x, y) =>
      x.localeCompare(y, undefined, { sensitivity: "base" }),
    );
    await expect(names).toEqual(sorted);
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
    await userEvent.click(
      canvas.getByRole("option", { name: /Clássico|Classic/ }),
    );
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(
        named(
          sampleBooks.filter(
            (b) => b.status === "read" && b.genres?.includes("classic"),
          ),
        ),
      ),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /Limpar filtros|Clear filters/ }),
    );
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(shelf.length),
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
    await expect(
      await canvas.findByText(/Nenhum livro|No books match/),
    ).toBeVisible();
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

/** Many books: the grid shows the first ones and a button adds more. */
export const ShowsMoreBooks = meta.story({
  tags: ["!dev"],
  args: {
    initialView: "grid",
    books: Array.from({ length: 30 }, (_, i) => ({
      ...shelf[i % shelf.length]!,
      id: `many-${i}`,
    })),
  },
  play: async ({ canvas }) => {
    const cards = () => canvas.getAllByRole("listitem").length;
    await expect(cards()).toBe(24);
    await userEvent.click(
      canvas.getByRole("button", { name: /Mostrar mais|Show more/ }),
    );
    await expect(cards()).toBe(30);
    await expect(
      canvas.queryByRole("button", { name: /Mostrar mais|Show more/ }),
    ).toBeNull();
  },
});

/** The wishlist is a shelf of its own: none of its books show with the rest of the library. */
export const WishlistIsApart = meta.story({
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    await expect(wishlist.length).toBeGreaterThan(0);
    for (const book of wishlist) {
      await expect(canvas.queryByText(book.title)).toBeNull();
    }
  },
});

/** Choosing the wishlist status shows only the wishlist. */
export const ShowsTheWishlist = meta.story({
  tags: ["!dev"],
  args: { initialView: "grid" },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Estado|Status/ }),
    );
    await userEvent.click(
      canvas.getByRole("option", { name: /Lista de desejos|Wishlist/ }),
    );
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(wishlist.length),
    );
    await expect(canvas.getByText(wishlist[0]!.title)).toBeVisible();
  },
});

/** A library that only holds wishlist books says where they are, not that it is empty. */
export const OnlyWishlist = meta.story({
  args: { books: wishlist, initialView: "grid" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/fica à parte|kept apart/)).toBeVisible();
  },
});

/** Regression: with a wishlist book between two others, dragging puts the book where it was dropped (the wishlist is not counted). */
export const DragIgnoresTheWishlist = meta.story({
  tags: ["!dev"],
  args: {
    initialView: "grid",
    books: [
      { ...shelf[0]!, id: "a", title: "Alpha", position: 10 },
      {
        ...shelf[1]!,
        id: "w",
        title: "Wish",
        status: "wishlist",
        position: 15,
      },
      { ...shelf[2]!, id: "b", title: "Bravo", position: 20 },
      { ...shelf[3]!, id: "c", title: "Charlie", position: 30 },
    ],
  },
  render: (args) => <EditableLibrary books={args.books} initialView="grid" />,
  play: async ({ canvas }) => {
    await expect(gridTitles(canvas)).toEqual(["Alpha", "Bravo", "Charlie"]);
    canvas
      .getAllByRole("heading", { level: 3 })[0]!
      .querySelector("button")!
      .focus();
    // Alpha moves one place right: it must land after Bravo, not just past the wishlist book.
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await waitFor(() =>
      expect(gridTitles(canvas)).toEqual(["Bravo", "Alpha", "Charlie"]),
    );
  },
});

/** Regression: moving a book to the wishlist from its card does not just make it vanish: it says where it went. */
export const SaysWhenABookGoesToTheWishlist = meta.story({
  tags: ["!dev"],
  render: (args) => <EditableLibrary books={args.books} defaultOpenId="1" />,
  play: async ({ canvas }) => {
    const wish = await waitFor(
      () => canvas.getByRole("radio", { name: /Lista de desejos|Wishlist/ }),
      { timeout: 30000 },
    );
    await userEvent.click(wish);
    await waitFor(
      () =>
        expect(
          canvas.getByText(
            /passou para a lista de desejos|moved to the wishlist/,
          ),
        ).toBeInTheDocument(),
      // The scene is slow to build on a busy machine: do not give up after the default second.
      { timeout: 10000 },
    );
  },
});

/** The top bar of a signed-in person: the name, "Import and backup", the language switch and "Sign out" in the corner; below it the search, the filters, "Add a book" and the view switch. */
export const SignedInTopBar = meta.story({
  args: {
    homeHref: "/library",
    toolbarAction: <AddBookLink />,
    actions: (
      <>
        <StatsLink />
        <BackupLink />
        <LanguageToggle />
        <SignOutButton />
      </>
    ),
  },
  decorators: [withAuth(signedInState)],
  play: async ({ canvas }) => {
    const header = within(canvas.getByRole("banner"));
    // "Add a book" sits beside the filters, not in the top bar.
    await expect(
      canvas.getByRole("link", { name: /Adicionar um livro|Add a book/ }),
    ).toBeVisible();
    await expect(
      header.getByRole("link", { name: /Importar|Import/ }),
    ).toBeVisible();
    await expect(
      header.getByRole("button", { name: /Sair|Sign out/ }),
    ).toBeVisible();
    // The search and the view switch are a row of their own, below.
    await expect(
      canvas.getByRole("searchbox", { name: /Pesquisar|Search/ }),
    ).toBeVisible();
  },
});

/** Books of a series stand together with their number at the foot of the spine. */
export const SeriesOnTheShelf = meta.story({
  args: {
    books: shelf.slice(0, 6).map((book, index) =>
      index < 3
        ? {
            ...book,
            series: "Dune",
            volume: index + 1,
            title: `Dune ${index + 1}`,
          }
        : book,
    ),
  },
  play: async ({ canvas }) => {
    await expect(bookButtons(canvas)).toHaveLength(6);
  },
});

/** Regression: on a phone, a finger swipe sideways moves the carousel one book (it did nothing before); a vertical drag does not. */
export const SwipesTheCarousel = meta.story({
  tags: ["!dev"],
  args: { initialView: "carousel" },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(bookButtons(canvas)[0]).toHaveAttribute("aria-current", "true"),
    );
    const stage = canvas.getByRole("region", { name: /fila|row/i });
    const swipe = (from: [number, number], to: [number, number]) => {
      const touch = (type: string, [x, y]: [number, number]) =>
        stage.dispatchEvent(
          new PointerEvent(type, {
            pointerType: "touch",
            pointerId: 7,
            clientX: x,
            clientY: y,
            bubbles: true,
          }),
        );
      touch("pointerdown", from);
      touch("pointerup", to);
    };
    // A swipe to the left shows the next book.
    swipe([300, 200], [100, 205]);
    await waitFor(() =>
      expect(bookButtons(canvas)[1]).toHaveAttribute("aria-current", "true"),
    );
    // A mostly vertical drag is the page scrolling: the carousel stays.
    swipe([200, 100], [190, 300]);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(bookButtons(canvas)[1]).toHaveAttribute(
      "aria-current",
      "true",
    );
    // A swipe to the right goes back.
    swipe([100, 200], [300, 200]);
    await waitFor(() =>
      expect(bookButtons(canvas)[0]).toHaveAttribute("aria-current", "true"),
    );
  },
});

/** The share button (a paper plane) appears only while the wishlist is on screen. */
export const ShareButtonWithTheWishlist = meta.story({
  tags: ["!dev"],
  args: {
    initialView: "grid",
    shareAction: (
      <button type="button" aria-label="Share the wishlist">
        Share
      </button>
    ),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: "Share the wishlist" }),
    ).toBeNull();
    await userEvent.click(
      canvas.getByRole("button", { name: /Estado|Status/ }),
    );
    await userEvent.click(
      canvas.getByRole("option", { name: /Lista de desejos|Wishlist/ }),
    );
    await expect(
      await canvas.findByRole("button", { name: "Share the wishlist" }),
    ).toBeVisible();
  },
});

/** Stands for a reload: the library is thrown away and built again, with the same place to keep its view. */
function ReloadingLibrary({ books }: { books: Book[] }) {
  const [round, setRound] = useState(0);
  return (
    <>
      <button type="button" onClick={() => setRound((n) => n + 1)}>
        Reload
      </button>
      <Library key={round} books={books} persistKey="story-reload" />
    </>
  );
}

/** Regression: the view she chose is still there after a reload (or a change of language); it used to go back to the shelf. */
export const RemembersTheViewAfterAReload = meta.story({
  tags: ["!dev"],
  render: (args) => <ReloadingLibrary books={args.books} />,
  play: async ({ canvas }) => {
    localStorage.removeItem("story-reload-view");
    await userEvent.click(
      canvas.getByRole("radio", { name: /carrossel|carousel/i }),
    );
    await expect(
      canvas.getByRole("radio", { name: /carrossel|carousel/i }),
    ).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Reload" }));
    await expect(
      canvas.getByRole("radio", { name: /carrossel|carousel/i }),
    ).toBeChecked();
    localStorage.removeItem("story-reload-view");
  },
});

/** A cover as a picture of a given shape (an SVG with a grid and a frame, so stretching or cutting shows). */
const picture = (width: number, height: number, color: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${color}"/><rect x="6" y="6" width="${width - 12}" height="${height - 12}" fill="none" stroke="white" stroke-width="6"/><circle cx="${width / 2}" cy="${height / 2}" r="${width / 4}" fill="white"/></svg>`,
  )}`;

/** Covers keep their proportion on the shelf: a tall manga, a square one (cut to the widest cover), and a very thin one (cut to the narrowest). The circles stay round. */
export const CoversKeepTheirProportion = meta.story({
  args: {
    initialView: "carousel",
    books: [
      {
        ...shelf[0]!,
        id: "m",
        title: "Tall",
        coverUrl: picture(300, 440, "#2f6b70"),
        coverImage: undefined,
      },
      {
        ...shelf[1]!,
        id: "s",
        title: "Square",
        coverUrl: picture(400, 400, "#a5452d"),
        coverImage: undefined,
      },
      {
        ...shelf[2]!,
        id: "t",
        title: "Thin",
        coverUrl: picture(200, 600, "#d6a23e"),
        coverImage: undefined,
      },
      {
        ...shelf[3]!,
        id: "n",
        title: "Normal",
        coverUrl: picture(300, 450, "#2d5a3d"),
        coverImage: undefined,
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(bookButtons(canvas)).toHaveLength(4);
  },
});

/** Series: filtering by one shows what she has of it and which volumes are missing. */
export const FiltersBySeries = meta.story({
  tags: ["!dev"],
  args: {
    initialView: "grid",
    series: [
      {
        id: "sh",
        name: "Haikyuu!!",
        totalVolumes: 6,
        createdAt: 1,
        updatedAt: 1,
      },
    ],
    books: [
      {
        ...shelf[0]!,
        id: "h1",
        title: "Haikyuu!! 1",
        seriesId: "sh",
        volume: 1,
      },
      {
        ...shelf[1]!,
        id: "h2",
        title: "Haikyuu!! 2",
        seriesId: "sh",
        volume: 2,
      },
      {
        ...shelf[2]!,
        id: "h4",
        title: "Haikyuu!! 4",
        seriesId: "sh",
        volume: 4,
      },
      { ...shelf[3]!, id: "x", title: "Something else" },
    ],
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /^(Série|Series)/ }),
    );
    await userEvent.click(canvas.getByRole("option", { name: "Haikyuu!!" }));
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(3),
    );
    await expect(canvas.getByText(/3, 5–6/)).toBeVisible();
    await expect(canvas.queryByText("Something else")).toBeNull();
  },
});
