import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SearchFeature } from "./SearchFeature";

const meta = preview.meta({
  title: "Home/SearchFeature",
  component: SearchFeature,
  parameters: { layout: "fullscreen" },
});

/** Nine sample books, before any search. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(9);
  },
});

/** Accents and capitals do not matter: "eca" finds Eça de Queirós. */
export const IgnoresAccents = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("searchbox"), "ECA");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
    await expect(canvas.getByText("A Cidade e as Serras")).toBeVisible();
  },
});

/** A search with no match says so. */
export const NoMatch = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("searchbox"), "zzzz");
    await expect(canvas.queryAllByRole("listitem")).toHaveLength(0);
    await expect(
      canvas.getByText(/Nenhum livro|No book matches/),
    ).toBeVisible();
  },
});

/** The status filters narrow the list. */
export const FiltersByStatus = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: /Lido|Read/ }));
    const count = canvas.getAllByRole("listitem").length;
    await expect(count).toBeGreaterThan(0);
    await expect(count).toBeLessThan(9);
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("searchbox")).toBeVisible();
  },
});
