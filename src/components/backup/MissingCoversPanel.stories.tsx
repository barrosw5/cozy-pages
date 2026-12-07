import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { MissingCoversPanel } from "./MissingCoversPanel";

const meta = preview.meta({
  title: "Backup/MissingCoversPanel",
  component: MissingCoversPanel,
  args: { count: 12, busy: false, onFind: fn() },
});

/** Books without a cover, and the button to look for them. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/12 livros|12 books/)).toBeVisible();
    await expect(
      canvas.getByRole("button", {
        name: /Procurar as capas|Find the missing/,
      }),
    ).toBeEnabled();
  },
});

/** Every book has a cover. */
export const AllHaveCovers = meta.story({
  args: { count: 0 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
});

/** A search is going on. */
export const Busy = meta.story({
  args: { busy: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** The button asks to look. */
export const Finds = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button"));
    await expect(args.onFind).toHaveBeenCalledTimes(1);
  },
});
