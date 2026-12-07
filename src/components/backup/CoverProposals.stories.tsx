import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { CoverProposals } from "./CoverProposals";

const proposals = [
  {
    id: "1",
    title: "Dom Casmurro",
    author: "Machado de Assis",
    url: "https://example.test/1.jpg",
    match: "sure" as const,
  },
  {
    id: "2",
    title: "Maias",
    author: "Eça de Queirós",
    url: "https://example.test/2.jpg",
    match: "close" as const,
  },
];

const meta = preview.meta({
  title: "Backup/CoverProposals",
  component: CoverProposals,
  args: {
    proposals,
    unmatched: [],
    selected: new Set(["1"]),
    onToggle: fn(),
    onChoose: fn(),
    onApply: fn(),
    onDiscard: fn(),
  },
});

/** The covers found: the sure one is ticked, the close one is marked and not ticked. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(2);
    await expect(canvas.getAllByRole("checkbox")[0]).toBeChecked();
    await expect(canvas.getAllByRole("checkbox")[1]).not.toBeChecked();
    await expect(
      canvas.getByText(/Parece ser este livro|Looks like this book/),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Usar 1 capa|Use 1 cover/ }),
    ).toBeEnabled();
  },
});

/** Nothing ticked: nothing to use. */
export const NothingChosen = meta.story({
  args: { selected: new Set<string>() },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Usar capas|Use covers/ }),
    ).toBeDisabled();
  },
});

/** Nothing found: nothing shows. */
export const Empty = meta.story({
  args: { proposals: [], unmatched: [], selected: new Set<string>() },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toBeEmptyDOMElement();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Ticking, using and discarding send their events. */
export const Interacts = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getAllByRole("checkbox")[1]!);
    await expect(args.onToggle).toHaveBeenCalledWith("2");
    await userEvent.click(
      canvas.getByRole("button", { name: /Usar 1 capa|Use 1 cover/ }),
    );
    await expect(args.onApply).toHaveBeenCalledTimes(1);
    await userEvent.click(
      canvas.getByRole("button", { name: /Descartar|Discard/ }),
    );
    await expect(args.onDiscard).toHaveBeenCalledTimes(1);
  },
});

/** Books the search found no cover for are listed, to choose one by hand. */
export const WithBooksWithoutACover = meta.story({
  args: {
    unmatched: [{ id: "9", title: "Livro Raro", author: "Autor Desconhecido" }],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Livro Raro")).toBeVisible();
    await expect(
      canvas.getByRole("button", {
        name: /Escolher uma capa para|Choose a cover for/,
      }),
    ).toBeVisible();
  },
});

/** Only books without a cover: no list of covers, and no "use" button. */
export const OnlyBooksWithoutACover = meta.story({
  args: {
    proposals: [],
    selected: new Set<string>(),
    unmatched: [{ id: "9", title: "Livro Raro" }],
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("checkbox")).toBeNull();
    await expect(canvas.queryByRole("button", { name: /Usar|Use/ })).toBeNull();
  },
});

/** "Other covers" opens the covers that exist for the book, and the one she picks is handed over. */
export const ChoosesAnotherCover = meta.story({
  tags: ["!dev"],
  args: {
    finderDeps: {
      getToken: async () => "token",
      fetchImpl: (async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          result: {
            isbn: "9780141439518",
            title: "Dom Casmurro",
            authors: ["Machado de Assis"],
            covers: [
              { source: "openlibrary", url: "https://example.test/other.jpg" },
            ],
          },
        }),
      })) as unknown as typeof fetch,
    },
    proposals: [{ ...proposals[0]!, isbn: "9780141439518" }],
  },
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Ver outras capas|See other covers/ }),
    );
    const dialog = within(canvasElement.querySelector("dialog")!);
    await userEvent.click(
      (await dialog.findAllByRole("button", { name: /Capa 1|Cover 1/ }))[0]!,
    );
    await expect(args.onChoose).toHaveBeenCalledWith(
      "1",
      "https://example.test/other.jpg",
    );
  },
});
