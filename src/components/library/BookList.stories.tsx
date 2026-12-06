import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sampleBooks } from "../fixtures/books";
import { BookList } from "./BookList";

const meta = preview.meta({
  title: "Library/BookList",
  component: BookList,
  args: { books: sampleBooks, openId: null, onToggle: () => {} },
});

/** The plain list shown when the browser cannot draw 3D. */
export const Visible = meta.story({
  args: { visible: true },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(
      sampleBooks.length,
    );
    await expect(canvas.getAllByRole("button")[0]).toBeVisible();
  },
});

/** One book is open. */
export const WithOpenBook = meta.story({
  args: { visible: true, openId: "2" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Ricardo Reis/ }),
    ).toHaveAttribute("aria-expanded", "true");
  },
});

/** The same list, hidden: it is still there for the keyboard and screen readers. */
export const Hidden = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(
      sampleBooks.length,
    );
  },
});

/** At night. */
export const Night = meta.story({
  args: { visible: true },
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button")[0]).toBeVisible();
  },
});
