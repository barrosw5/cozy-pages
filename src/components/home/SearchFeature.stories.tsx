import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SearchFeature } from "./SearchFeature";

const meta = preview.meta({
  title: "Home/SearchFeature",
  component: SearchFeature,
  parameters: { layout: "fullscreen" },
});

/** The app's own filters over the sample books, with the first results as cards. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("searchbox")).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(6);
  },
});

/** Accents and capitals do not matter: "ECA" finds both books by Eça de Queirós. */
export const IgnoresAccents = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("searchbox"), "ECA");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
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

/** The status filter narrows the results: four sample books are on the wishlist. */
export const FiltersByStatus = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Estado|Status/ }),
    );
    await userEvent.click(
      canvas.getByRole("option", { name: /Lista de desejos|Wishlist/ }),
    );
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("searchbox")).toBeVisible();
  },
});
