import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import type { Series } from "@/lib/series";
import { SeriesDialog } from "./SeriesDialog";

const series: Series = {
  id: "sh",
  name: "Haikyuu!!",
  totalVolumes: 45,
  createdAt: 1,
  updatedAt: 1,
};

const meta = preview.meta({
  title: "Library/SeriesDialog",
  component: SeriesDialog,
  parameters: { layout: "fullscreen" },
  args: { series, onSave: fn(), onRemove: fn(), onClose: fn() },
});

const dialog = (el: HTMLElement) => within(el.querySelector("dialog")!);

/** The name and the total, ready to change. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    await expect(
      dialog(canvasElement).getByLabelText(/Nome da coleção|Collection name/),
    ).toHaveValue("Haikyuu!!");
    await expect(
      dialog(canvasElement).getByLabelText(/Quantos volumes|How many volumes/),
    ).toHaveValue("45");
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Saving sends the new name and total. */
export const Saves = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    const d = dialog(canvasElement);
    await userEvent.clear(d.getByLabelText(/Quantos volumes|How many volumes/));
    await userEvent.type(
      d.getByLabelText(/Quantos volumes|How many volumes/),
      "50",
    );
    await userEvent.click(d.getByRole("button", { name: /^(Guardar|Save)$/ }));
    await expect(args.onSave).toHaveBeenCalledWith({
      name: "Haikyuu!!",
      totalVolumes: 50,
    });
  },
});

/** An empty name is refused. */
export const NeedsAName = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    const d = dialog(canvasElement);
    await userEvent.clear(d.getByLabelText(/Nome da coleção|Collection name/));
    await userEvent.click(d.getByRole("button", { name: /^(Guardar|Save)$/ }));
    await expect(d.getByRole("alert")).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();
  },
});

/** Deleting asks first, and keeps the books. */
export const AsksBeforeDeleting = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    const d = dialog(canvasElement);
    await userEvent.click(
      d.getByRole("button", { name: /Apagar coleção|Delete collection/ }),
    );
    await expect(d.getByText(/Os livros ficam|The books stay/)).toBeVisible();
    await expect(args.onRemove).not.toHaveBeenCalled();
    await userEvent.click(
      d.getByRole("button", {
        name: /^(Apagar coleção|Delete collection)$/,
        description: undefined,
      }),
    );
    await waitFor(() => expect(args.onRemove).toHaveBeenCalledTimes(1));
  },
});
