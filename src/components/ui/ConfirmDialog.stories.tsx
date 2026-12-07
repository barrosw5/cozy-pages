import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ConfirmDialog } from "./ConfirmDialog";

const meta = preview.meta({
  title: "Ui/ConfirmDialog",
  component: ConfirmDialog,
  parameters: { layout: "fullscreen" },
  args: {
    title: "Delete book",
    message: "Delete Dom Casmurro? This cannot be undone.",
    cancelLabel: "Keep it",
    confirmLabel: "Yes, delete",
    onCancel: fn(),
    onConfirm: fn(),
  },
});

/** A small alert in the middle: the safe answer has the focus. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alertdialog")).toHaveTextContent(
      "Dom Casmurro",
    );
    await expect(canvas.getByRole("button", { name: "Keep it" })).toHaveFocus();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Escape and "Keep it" answer no. */
export const Cancels = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Keep it" }));
    await expect(args.onCancel).toHaveBeenCalledTimes(1);
    await expect(args.onConfirm).not.toHaveBeenCalled();
  },
});

/** The red button answers yes. */
export const Confirms = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Yes, delete" }));
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
  },
});
