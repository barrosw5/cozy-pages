import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SharedWishlistView } from "./SharedWishlistView";

const meta = preview.meta({
  title: "Share/SharedWishlistView",
  component: SharedWishlistView,
  parameters: { layout: "fullscreen" },
  args: { state: { status: "loading" } },
});

/** What a friend sees: the books as covers and titles, and nothing to click. */
export const Ready = meta.story({
  args: {
    state: {
      status: "ready",
      books: [
        { id: "1", copy: { title: "Dune", authors: ["Frank Herbert"] } },
        {
          id: "2",
          copy: {
            title: "Emma",
            authors: ["Jane Austen"],
            publishedYear: 1815,
          },
        },
        { id: "3", copy: { title: "Sapiens", authors: [] } },
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    // A friend can only look: the titles are not buttons.
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.getByRole("heading", { name: "Dune" })).toBeVisible();
  },
});

/** Opening. */
export const Loading = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
  },
});

/** A wishlist with no books (yet). */
export const Empty = meta.story({
  args: { state: { status: "ready", books: [] } },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/ainda não tem livros|has no books yet/),
    ).toBeVisible();
  },
});

/** The link is wrong, or sharing was stopped. */
export const Missing = meta.story({
  args: { state: { status: "missing" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      /já não funciona|does not work/,
    );
  },
});

/** The wishlist could not be read. */
export const Failed = meta.story({
  args: { state: { status: "failed" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: {
    state: {
      status: "ready",
      books: [{ id: "1", copy: { title: "Dune", authors: ["Frank Herbert"] } }],
    },
  },
});
