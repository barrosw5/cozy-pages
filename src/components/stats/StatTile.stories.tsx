import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { StatTile } from "./StatTile";

const meta = preview.meta({
  title: "Stats/StatTile",
  component: StatTile,
  decorators: [
    (Story) => (
      <dl>
        <Story />
      </dl>
    ),
  ],
  args: { label: "Pages read", value: "3,420" },
});

/** One number with its name. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("3,420")).toBeVisible();
  },
});

/** With a note about what is missing from the number. */
export const WithNote = meta.story({
  args: { note: "2 books have no page count" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/2 books/)).toBeVisible();
  },
});
