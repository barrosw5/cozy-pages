import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { BarList } from "./BarList";

const meta = preview.meta({
  title: "Stats/BarList",
  component: BarList,
  args: {
    label: "By genre",
    items: [
      { key: "a", label: "Novel", value: 8 },
      { key: "b", label: "History", value: 4 },
      { key: "c", label: "Fantasy", value: 1 },
    ],
  },
});

/** Bars as long as their values, with the value at the end of each. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(canvas.getByText("8")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
