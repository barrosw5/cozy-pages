import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import type { Book } from "@/lib/books";
import type { Series } from "@/lib/series";
import { SeriesPicker } from "./SeriesPicker";

const series: Series[] = [
  { id: "sh", name: "Haikyuu!!", totalVolumes: 45, createdAt: 1, updatedAt: 1 },
  { id: "sn", name: "Naruto", createdAt: 1, updatedAt: 1 },
];
const volume = (id: string, n: number): Book => ({
  id,
  title: `Haikyuu!! ${n}`,
  authors: [],
  status: "owned",
  seriesId: "sh",
  volume: n,
  createdAt: 1,
  updatedAt: 1,
});
const books = [volume("a", 1), volume("b", 2), volume("c", 4)];

/** Holds the chosen series, as the form does. */
function Holder({
  initial = "",
  onCreate,
}: {
  initial?: string;
  onCreate?: () => string | null;
}) {
  const [value, setValue] = useState(initial);
  const [suggested, setSuggested] = useState<number | null>(null);
  return (
    <>
      <SeriesPicker
        tools={{ series, books, onCreate: onCreate ?? (() => "snew") }}
        value={value}
        onChange={setValue}
        onVolumeSuggestion={setSuggested}
      />
      <output aria-label="suggested">{suggested ?? ""}</output>
    </>
  );
}

const meta = preview.meta({
  title: "Book/SeriesPicker",
  component: Holder,
  args: { onCreate: fn(() => "snew") },
});

const select = (canvas: {
  getByRole: (r: string, o?: object) => HTMLElement;
}) => canvas.getByRole("button", { name: /^(Coleção|Collection):/ });

/** Opens the dropdown and chooses an option by its name. */
async function choose(
  canvas: Parameters<typeof select>[0] & {
    findByRole: (r: string, o?: object) => Promise<HTMLElement>;
  },
  option: string | RegExp,
) {
  await userEvent.click(select(canvas));
  await userEvent.click(await canvas.findByRole("option", { name: option }));
}

/** No series chosen: the series she has, and "create a new one". */
export const Empty = meta.story({
  play: async ({ canvas }) => {
    await expect(select(canvas)).toHaveTextContent(/Nenhuma|None/);
    await userEvent.click(select(canvas));
    await expect(canvas.getAllByRole("option")).toHaveLength(4);
  },
});

/** A series with a total: what she has and what is missing. */
export const WithATotal = meta.story({
  args: { initial: "sh" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/3 de 45|3 of 45/)).toBeVisible();
    await expect(canvas.getByText(/3, 5–45/)).toBeVisible();
  },
});

/** A series with no total: only the gaps she can see. */
export const WithoutATotal = meta.story({
  args: { initial: "sn" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/0 volumes/)).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { initial: "sh" },
});

/** Choosing a series offers the number of the first volume she is missing. */
export const OffersTheNextVolume = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await choose(canvas, /Haikyuu/);
    await expect(canvas.getByLabelText("suggested")).toHaveTextContent("3");
  },
});

/** "Create a new series" asks for a name and a total, makes it, and chooses it. */
export const CreatesASeries = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await choose(canvas, /Criar uma|Create a new/);
    await userEvent.type(
      canvas.getByLabelText(/Nome da coleção|Collection name/),
      "One Piece",
    );
    await userEvent.type(
      canvas.getByLabelText(/Quantos volumes|How many volumes/),
      "110",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /Criar coleção|Create collection/ }),
    );
    await expect(args.onCreate).toHaveBeenCalledWith({
      name: "One Piece",
      totalVolumes: 110,
    });
    // The new series is chosen (the form shows it once the list has it) and the first volume is offered.
    await expect(canvas.queryByRole("group")).toBeNull();
    await expect(canvas.getByLabelText("suggested")).toHaveTextContent("1");
  },
});

/** A name is needed: otherwise it says so and makes nothing. */
export const NeedsAName = meta.story({
  tags: ["!dev"],
  args: { onCreate: fn(() => null) },
  play: async ({ canvas }) => {
    await choose(canvas, /Criar uma|Create a new/);
    await userEvent.click(
      canvas.getByRole("button", { name: /Criar coleção|Create collection/ }),
    );
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});
