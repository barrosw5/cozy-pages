import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Modal } from "./Modal";

const meta = preview.meta({
  title: "Ui/Modal",
  component: Modal,
  parameters: { layout: "fullscreen" },
  args: {
    title: "A title",
    onClose: fn(),
    children: <p className="font-serif">What the dialog says.</p>,
  },
});

/** A dialog with a title, the content and a close button. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const dialog = canvasElement.querySelector("dialog")!;
    await expect(dialog).toHaveAttribute("open");
    await expect(
      within(dialog).getByRole("heading", { name: "A title" }),
    ).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** The close button closes it. */
export const Closes = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    const dialog = canvasElement.querySelector("dialog")!;
    await userEvent.click(
      within(dialog).getByRole("button", { name: /Fechar|Close/ }),
    );
    // Told once, at once; and the dialog is really closed.
    await expect(args.onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(dialog).not.toHaveAttribute("open"));
  },
});

import { within } from "storybook/test";
