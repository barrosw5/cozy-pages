import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { UpdateNotice } from "./UpdateNotice";

const meta = preview.meta({
  title: "Pwa/UpdateNotice",
  component: UpdateNotice,
  args: { onUpdate: fn(), onDismiss: fn() },
});

/** A new version is ready. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Atualizar|Update/ }),
    ).toBeEnabled();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** "Update" and "Later" send their events. */
export const Interacts = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Atualizar|Update/ }),
    );
    await expect(args.onUpdate).toHaveBeenCalledTimes(1);
    await userEvent.click(
      canvas.getByRole("button", { name: /Mais tarde|Later/ }),
    );
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
  },
});
