import { useState, type ComponentProps } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { positionForShelfMove } from "@/lib/sortBooks";
import type { Book } from "@/lib/books";
import preview from "../../../.storybook/preview";
import { SignOutButton } from "../auth/SignOutButton";
import { LanguageToggle } from "../shared/LanguageToggle";
import { signedInState, withAuth } from "../fixtures/auth";
import { readBooks, sampleBooks } from "../fixtures/books";
import { AccountMenu } from "./AccountMenu";
import { BackupLink } from "./BackupLink";
import { Library } from "./Library";

const meta = preview.meta({
  title: "Library/Library",
  component: Library,
  parameters: { layout: "fullscreen" },
  args: { books: [...sampleBooks, ...readBooks] },
});

const bookButtons = (canvas: {
  queryAllByRole: (role: string, o?: object) => HTMLElement[];
}) => canvas.queryAllByRole("button", { name: /^(Abrir|Open) / });

/** The wishlist is kept apart: the shelf shows only the other books. */
const all = [...sampleBooks, ...readBooks];
const shelf = all.filter((book) => book.status !== "wishlist");
const wishlist = all.filter((book) => book.status === "wishlist");
const finished = all.filter((book) => book.status === "read");

/** Opens the menu in the top left corner and chooses one of its options. */
async function chooseInMenu(canvas: ReturnType<typeof within>, option: RegExp) {
  await userEvent.click(canvas.getByRole("button", { name: /Mostrar|Show/ }));
  await userEvent.click(await canvas.findByRole("option", { name: option }));
}

/** The shelf: books standing on open wooden shelves, lit by the sun, with the sheets at the bottom left. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("tab", { name: /Estante|Shelves/ }),
    ).toHaveAttribute("aria-selected", "true");
    await expect(bookButtons(canvas)).toHaveLength(shelf.length);
  },
});

/** The list: title and author on the left, the cover on the right; a book she has read also shows its dates and rating. */
export const List = meta.story({
  args: { initialSheet: "list" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("tab", { name: /Lista|List/ }),
    ).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(shelf.length);
    const row = within(
      canvas.getAllByText("Quincas Borba")[0]!.closest("li") as HTMLElement,
    );
    await expect(
      row.getByRole("img", { name: /5 em 5|5 out of 5/ }),
    ).toBeVisible();
    await expect(row.getByText(/2026/)).toBeVisible();
  },
});

/** The statistics: top authors, favourite book, genres, the year she read most and a calendar. */
export const Statistics = meta.story({
  args: { initialSheet: "stats" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: /Top 5/ })).toBeVisible();
    const authors = within(
      canvas.getByRole("heading", { name: /Top 5/ }).closest("section")!,
    ).getAllByRole("listitem");
    await expect(authors[0]).toHaveTextContent("Machado de Assis");
    await expect(
      canvas.getByRole("heading", { name: /favorito|favourite/i }),
    ).toBeVisible();
    // This year's books and pages; the calendar is gone.
    await expect(
      canvas.getByRole("heading", {
        name: new RegExp(String(new Date().getFullYear())),
      }),
    ).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
});

/** No finished reading yet: the statistics say what to do instead of showing empty charts. */
export const StatisticsEmpty = meta.story({
  // Books that are not finished with a date (a read book with no finish date is not counted either).
  args: {
    initialSheet: "stats",
    books: sampleBooks.map((book) => ({ ...book, finishedAt: undefined })),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/Ainda não há leituras|no finished readings/),
    ).toBeVisible();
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

/** No books yet: empty shelves and a note. */
export const Empty = meta.story({
  args: { books: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("tab")).toHaveLength(3);
    await expect(
      canvas.getByText(/Ainda não tens livros|no books yet/i),
    ).toBeVisible();
  },
});

/** At night: the moon and a lamp light the shelves. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("tab")).toHaveLength(3);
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

/** The open book's card is a short summary: title, author, rating, status, dates and notes. */
export const CardOnTheShelf = meta.story({
  args: { defaultOpenId: "1" },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByRole("article")).toBeVisible(), {
      timeout: 30000,
    });
    // The demo and the stories have no edit sheet, so the card has no Edit button.
    await expect(
      canvas.queryByRole("button", { name: /Editar|Edit/ }),
    ).toBeNull();
  },
});

/** A book with a change the server has not accepted yet says so on its card. */
export const NotSyncedYet = meta.story({
  args: { defaultOpenId: "1", pendingIds: new Set(["1"]) },
  play: async ({ canvas }) => {
    await waitFor(
      () =>
        expect(
          canvas.getByText(/Ainda não sincronizado|Not synced/),
        ).toBeVisible(),
      { timeout: 30000 },
    );
  },
});

/** The corners: the account menu (language, import and backup, home, sign out) and the add button. */
export const SignedInCorners = meta.story({
  args: {
    renderAddBook: (close) => (
      <dialog open aria-label="Register book">
        <button type="button" onClick={close}>
          Close the form
        </button>
      </dialog>
    ),
    account: (
      <AccountMenu name="Ana">
        <LanguageToggle />
        <BackupLink />
        <SignOutButton />
      </AccountMenu>
    ),
  },
  decorators: [withAuth(signedInState)],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Conta|Account/ }),
    ).toHaveTextContent("A");
    await expect(
      canvas.getByRole("button", { name: /Adicionar um livro|Add a book/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("tablist", { name: /Páginas|pages/i }),
    ).toBeVisible();
  },
});

/** "Edit" on the card opens the edit sheet (over the shelf), not another page. */
export const EditsInASheet = meta.story({
  tags: ["!dev"],
  args: {
    defaultOpenId: "1",
    renderEditBook: (book, close) => (
      <dialog open aria-label={`Edit ${book.title}`}>
        <button type="button" onClick={close}>
          Close the form
        </button>
      </dialog>
    ),
  },
  play: async ({ canvas }) => {
    const edit = await waitFor(
      () => canvas.getByRole("button", { name: /Editar|Edit/ }),
      { timeout: 30000 },
    );
    await userEvent.click(edit);
    await expect(canvas.getByRole("dialog")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Close the form" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
  },
});

/** The account button opens its menu, and Escape closes it. */
export const OpensTheAccountMenu = meta.story({
  tags: ["!dev"],
  args: {
    account: (
      <AccountMenu name="Ana">
        <BackupLink />
        <SignOutButton />
      </AccountMenu>
    ),
  },
  decorators: [withAuth(signedInState)],
  play: async ({ canvas }) => {
    const account = canvas.getByRole("button", { name: /Conta|Account/ });
    await userEvent.click(account);
    await expect(
      canvas.getByRole("link", { name: /Importar|Import/ }),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(
      canvas.queryByRole("link", { name: /Importar|Import/ }),
    ).toBeNull();
    await expect(account).toHaveFocus();
  },
});

/** The add button opens the form in a dialog over the shelf. */
export const AddsABook = meta.story({
  tags: ["!dev"],
  args: {
    renderAddBook: (close) => (
      <dialog open aria-label="Register book">
        <button type="button" onClick={close}>
          Close the form
        </button>
      </dialog>
    ),
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Adicionar um livro|Add a book/ }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Close the form" }),
    );
    await waitFor(() =>
      expect(
        canvas.queryByRole("dialog", { name: "Register book" }),
      ).toBeNull(),
    );
  },
});

/** The sheets are tabs: choosing one shows its page, and the arrow keys move between them. */
export const SwitchesSheets = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /Lista|List/ }));
    await expect(
      canvas.getByRole("tabpanel", { name: /Lista|List/ }),
    ).toBeVisible();
    await userEvent.keyboard("{ArrowRight}");
    await expect(
      canvas.getByRole("tab", { name: /Estatísticas|Statistics/ }),
    ).toHaveAttribute("aria-selected", "true");
    await userEvent.click(canvas.getByRole("tab", { name: /Estante|Shelves/ }));
    await waitFor(() => expect(bookButtons(canvas)).toHaveLength(shelf.length));
  },
});

/** The menu in the top left corner keeps only the read books on the shelf. */
export const ShelfShowsOnlyReadBooks = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await chooseInMenu(canvas, /^Lidos$|^Read$/);
    await waitFor(() =>
      expect(bookButtons(canvas)).toHaveLength(finished.length),
    );
  },
});

/** The "year" choice keeps the books she finished that year. */
export const ShelfShowsAYear = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await chooseInMenu(canvas, /Lidos em 2025|Read in 2025/);
    const in2025 = all.filter(
      (book) => book.status === "read" && book.finishedAt?.startsWith("2025"),
    );
    await waitFor(() =>
      expect(bookButtons(canvas)).toHaveLength(in2025.length),
    );
  },
});

/** A filter with nothing in it says so, instead of an empty wall. */
export const ShelfNoMatches = meta.story({
  tags: ["!dev"],
  args: { books: sampleBooks.filter((book) => book.status !== "read") },
  play: async ({ canvas }) => {
    await chooseInMenu(canvas, /^Lidos$|^Read$/);
    await expect(
      await canvas.findByText(/Nenhum livro encontrado|No books found/),
    ).toBeVisible();
  },
});

/** The list searches by title, author or genre, ignoring accents and case. */
export const ListSearches = meta.story({
  tags: ["!dev"],
  args: { initialSheet: "list" },
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByRole("searchbox", { name: /Pesquisar|Search/ }),
      "memorias postumas",
    );
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(1),
    );
    await expect(canvas.getAllByText(/Brás Cubas/)[0]!).toBeVisible();
  },
});

/** The list's menu has the wishlist; the share button shows only with it. */
export const ListShowsTheWishlist = meta.story({
  tags: ["!dev"],
  args: {
    initialSheet: "list",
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
    await chooseInMenu(canvas, /Lista de desejos|Wishlist/);
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(wishlist.length),
    );
    await expect(
      canvas.getByRole("button", { name: "Share the wishlist" }),
    ).toBeVisible();
  },
});

/** The wishlist is a page of its own: none of its books stand on the shelf. */
export const WishlistIsApart = meta.story({
  play: async ({ canvas }) => {
    await expect(wishlist.length).toBeGreaterThan(0);
    for (const book of wishlist) {
      await expect(
        canvas.queryByRole("button", { name: `Abrir ${book.title}` }),
      ).toBeNull();
    }
  },
});

/** A library that only holds wishlist books says where they are, not that it is empty. */
export const OnlyWishlist = meta.story({
  args: { books: wishlist },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/própria página|page of their own/),
    ).toBeVisible();
  },
});

/** Opening a row of the list shows the book with its card. */
export const OpensABookFromTheList = meta.story({
  tags: ["!dev"],
  args: { initialSheet: "list" },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Quincas Borba/ }),
    );
    const dialog = within(
      await waitFor(() => {
        const element = canvasElement.querySelector("dialog[open]");
        if (!element) throw new Error("no dialog yet");
        return element as HTMLElement;
      }),
    );
    await expect(dialog.getByRole("article")).toBeVisible();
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
      () => canvas.getByRole("radio", { name: /TBR/ }),
      { timeout: 30000 },
    );
    await userEvent.click(owned);
    await expect(owned).toBeChecked();
  },
});

/** Alt and the arrow keys move the book that has focus on the shelf, and say so. */
export const MovesWithTheKeyboard = meta.story({
  tags: ["!dev"],
  render: (args) => <EditableLibrary books={args.books} />,
  play: async ({ canvas }) => {
    const before = bookButtons(canvas).map((b) => b.textContent);
    bookButtons(canvas)[0]!.focus();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await waitFor(() =>
      expect(bookButtons(canvas)[1]?.textContent).toBe(before[0]),
    );
    await expect(
      canvas.getByText(/passou para a posição 2|moved to position 2/),
    ).toBeInTheDocument();
  },
});

/** Regression: with a wishlist book between two others, moving a book one place puts it after the next shelf book (the wishlist is not counted). */
export const MoveIgnoresTheWishlist = meta.story({
  tags: ["!dev"],
  args: {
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
  render: (args) => <EditableLibrary books={args.books} />,
  play: async ({ canvas }) => {
    const titles = () =>
      bookButtons(canvas).map((b) =>
        (b.textContent ?? "").replace(/^(Abrir|Open) /, ""),
      );
    await expect(titles()).toEqual(["Alpha", "Bravo", "Charlie"]);
    bookButtons(canvas)[0]!.focus();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await waitFor(() =>
      expect(titles()).toEqual(["Bravo", "Alpha", "Charlie"]),
    );
  },
});

/** Moving a book to the wishlist from its card does not just make it vanish: it says where it went. */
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

/** Books of a collection stand together with their number at the foot of the spine. */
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

/** A tall wall: only about three shelves show, and the scrollbar at the right goes down. */
export const ManyBooksScroll = meta.story({
  args: {
    books: Array.from({ length: 300 }, (_, i) => ({
      ...shelf[i % shelf.length]!,
      id: `many-${i}`,
      title: `Book ${i + 1}`,
    })),
  },
  play: async ({ canvas }) => {
    await waitFor(
      () =>
        expect(
          canvas.getByRole("slider", { name: /Percorrer|Scroll/ }),
        ).toBeVisible(),
      { timeout: 30000 },
    );
  },
});

/** Her collections filter the list, and the progress panel shows which volumes are missing. */
export const FiltersByCollection = meta.story({
  tags: ["!dev"],
  args: {
    initialSheet: "list",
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
      canvas.getByRole("button", { name: /^(Coleção|Collection)/ }),
    );
    await userEvent.click(canvas.getByRole("option", { name: "Haikyuu!!" }));
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(3),
    );
    await expect(canvas.getByText(/3, 5–6/)).toBeVisible();
    await expect(canvas.queryByText("Something else")).toBeNull();
  },
});

/** Stands for a reload: the library is thrown away and built again, with the same place to keep its choices. */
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

/** The sheet she chose and the menu choice are still there after a reload (or a change of language). */
export const RemembersTheSheetAfterAReload = meta.story({
  tags: ["!dev"],
  render: (args) => <ReloadingLibrary books={args.books} />,
  play: async ({ canvas }) => {
    for (const key of ["sheet", "shelf", "list"])
      localStorage.removeItem(`story-reload-${key}`);
    await userEvent.click(canvas.getByRole("tab", { name: /Lista|List/ }));
    await chooseInMenu(canvas, /^Lidos$|^Read$/);
    await userEvent.click(canvas.getByRole("button", { name: "Reload" }));
    await expect(
      canvas.getByRole("tab", { name: /Lista|List/ }),
    ).toHaveAttribute("aria-selected", "true");
    await expect(
      canvas.getByRole("button", { name: /Mostrar|Show/ }),
    ).toHaveTextContent(/Lidos|Read/);
    for (const key of ["sheet", "shelf", "list"])
      localStorage.removeItem(`story-reload-${key}`);
  },
});

/** Regression: a view kept on the device by the old version ("carousel" or "grid") opens the shelf instead of breaking. */
export const OpensTheShelfForAnOldKeptView = meta.story({
  tags: ["!dev"],
  render: (args) => {
    localStorage.setItem("story-old-sheet", JSON.stringify("carousel"));
    return <Library books={args.books} persistKey="story-old" />;
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("tab", { name: /Estante|Shelves/ }),
    ).toHaveAttribute("aria-selected", "true");
    localStorage.removeItem("story-old-sheet");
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
