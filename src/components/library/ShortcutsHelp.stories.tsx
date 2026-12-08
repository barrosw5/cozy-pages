import { expect, fn, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ShortcutsHelp } from "./ShortcutsHelp";

const meta = preview.meta({
  title: "Library/ShortcutsHelp",
  component: ShortcutsHelp,
  parameters: { layout: "fullscreen" },
  args: { onClose: fn() },
});

/** Every shortcut, with its key. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const dialog = within(canvasElement.querySelector("dialog")!);
    await expect(dialog.getAllByRole("term")).toHaveLength(6);
    await expect(dialog.getByText("?")).toBeInTheDocument();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
