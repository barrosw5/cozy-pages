import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { TopAuthors } from "./TopAuthors";

const meta = preview.meta({
  title: "Stats/TopAuthors",
  component: TopAuthors,
  args: {
    authors: [
      { author: "Machado de Assis", count: 4 },
      { author: "George Orwell", count: 2 },
      { author: "Eça de Queirós", count: 1 },
    ],
  },
});

/** The authors, most read first, with their number of readings. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(canvas.getAllByRole("listitem")[0]).toHaveTextContent(
      "Machado de Assis",
    );
  },
});

/** No authors yet. */
export const Empty = meta.story({
  args: { authors: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("list")).toBeNull();
  },
});
