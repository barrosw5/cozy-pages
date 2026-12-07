import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ImportPicker } from "./ImportPicker";

const meta = preview.meta({
  title: "Backup/ImportPicker",
  component: ImportPicker,
  args: { onFile: fn() },
});

/** The button that chooses a file. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByLabelText(/Escolher um ficheiro|Choose a file/),
    ).toBeEnabled();
  },
});

/** Not available while something is being saved. */
export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByLabelText(/Escolher um ficheiro|Choose a file/),
    ).toBeDisabled();
  },
});

/** Choosing a file hands it over. */
export const ChoosesAFile = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    const file = new File(["title\nA"], "books.csv", { type: "text/csv" });
    await userEvent.upload(
      canvas.getByLabelText(/Escolher um ficheiro|Choose a file/),
      file,
    );
    await expect(args.onFile).toHaveBeenCalledWith(file);
  },
});
