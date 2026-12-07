import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ExportPanel } from "./ExportPanel";

const meta = preview.meta({
  title: "Backup/ExportPanel",
  component: ExportPanel,
  args: { count: 42, demo: false, onJson: fn(), onCsv: fn() },
});

/** Her books can be exported. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/42 (livros|books)/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: /JSON/ })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: /CSV/ })).toBeEnabled();
  },
});

/** Only the demo books: nothing of hers to export. */
export const Demo = meta.story({
  args: { demo: true, count: 0 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /JSON/ })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: /CSV/ })).toBeDisabled();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Each button asks for its file. */
export const Exports = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /JSON/ }));
    await userEvent.click(canvas.getByRole("button", { name: /CSV/ }));
    await expect(args.onJson).toHaveBeenCalledTimes(1);
    await expect(args.onCsv).toHaveBeenCalledTimes(1);
  },
});
