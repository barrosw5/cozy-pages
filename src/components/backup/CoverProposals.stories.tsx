import { expect, fn, userEvent } from "storybook/test";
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
    selected: new Set(["1"]),
    onToggle: fn(),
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
  args: { proposals: [], selected: new Set<string>() },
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
