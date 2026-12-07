import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import type { Book } from "@/lib/books";
import type { Series } from "@/lib/series";
import { SeriesProgressPanel } from "./SeriesProgressPanel";

const series: Series = {
  id: "sh",
  name: "Haikyuu!!",
  totalVolumes: 45,
  createdAt: 1,
  updatedAt: 1,
};
const volume = (n: number): Book => ({
  id: `v${n}`,
  title: `Haikyuu!! ${n}`,
  authors: [],
  status: "owned",
  seriesId: "sh",
  volume: n,
  createdAt: 1,
  updatedAt: 1,
});

const meta = preview.meta({
  title: "Library/SeriesProgressPanel",
  component: SeriesProgressPanel,
  args: { series, books: [1, 2, 4].map(volume), onEdit: fn() },
});

/** What she has of the series and which volumes are missing. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/3 de 45|3 of 45/)).toBeVisible();
    await expect(canvas.getByText(/3, 5–45/)).toBeVisible();
  },
});

/** Every volume: the series is complete. */
export const Complete = meta.story({
  args: {
    series: { ...series, totalVolumes: 3 },
    books: [1, 2, 3].map(volume),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/completa|complete/)).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** "Edit series" asks to change it. */
export const AsksToEdit = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Editar coleção|Edit collection/ }),
    );
    await expect(args.onEdit).toHaveBeenCalledTimes(1);
  },
});
