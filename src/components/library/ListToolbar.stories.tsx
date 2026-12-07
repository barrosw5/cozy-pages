import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ListToolbar } from "./ListToolbar";

const meta = preview.meta({
  title: "Library/ListToolbar",
  component: ListToolbar,
  args: {
    query: "",
    series: [],
    seriesId: null,
    onQuery: fn(),
    onSeries: fn(),
  },
});

/** Only the search box when she has no collections. */
export const SearchOnly = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("searchbox", { name: /Pesquisar|Search/ }),
    ).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

/** With collections, a choice to filter by one. */
export const WithCollections = meta.story({
  args: {
    series: [{ id: "a", name: "Dune", createdAt: 1, updatedAt: 1 }],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Coleção|Collection/ }),
    ).toBeVisible();
  },
});

/** Typing sends the words. */
export const Types = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByRole("searchbox"), "a");
    await expect(args.onQuery).toHaveBeenCalledWith("a");
  },
});
