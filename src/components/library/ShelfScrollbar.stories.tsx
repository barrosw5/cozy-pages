import { expect, fireEvent, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ShelfScrollbar } from "./ShelfScrollbar";

const meta = preview.meta({
  title: "Library/ShelfScrollbar",
  component: ShelfScrollbar,
  parameters: { layout: "fullscreen" },
  args: { value: 0, label: "Scroll the shelves", onChange: fn() },
  // It sits over the shelves, so it needs a frame to sit in.
  decorators: [
    (Story) => (
      <div className="relative h-96 bg-wall">
        <Story />
      </div>
    ),
  ],
});

const slider = (canvas: {
  getByRole: (r: string, o?: object) => HTMLElement;
}) => canvas.getByRole("slider", { name: "Scroll the shelves" });

/** At the top shelves. */
export const Top = meta.story({
  play: async ({ canvas }) => {
    await expect(slider(canvas)).toHaveValue("0");
    await expect(slider(canvas)).toHaveAttribute(
      "aria-orientation",
      "vertical",
    );
  },
});

/** Half way down. */
export const Middle = meta.story({
  args: { value: 0.5 },
  play: async ({ canvas }) => {
    await expect(slider(canvas)).toHaveValue("0.5");
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { value: 1 },
  play: async ({ canvas }) => {
    await expect(slider(canvas)).toBeVisible();
  },
});

/** Moving the slider sends the new place (a number from 0 to 1). */
export const Moves = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    fireEvent.change(slider(canvas), { target: { value: "0.7" } });
    await expect(args.onChange).toHaveBeenCalledWith(0.7);
  },
});
