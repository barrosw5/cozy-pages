import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { CardFeature } from "./CardFeature";

const meta = preview.meta({
  title: "Home/CardFeature",
  component: CardFeature,
  parameters: { layout: "fullscreen" },
});

/** A real book card with rating, synopsis and notes, and no link to a page that does not exist. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("article")).toBeVisible();
    await expect(
      canvas.queryByRole("link", { name: /Ver detalhes|See details/ }),
    ).toBeNull();
  },
});

/** The status can be changed. */
export const ChangesStatus = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    const reading = canvas.getByRole("radio", { name: /A ler|Reading/ });
    await userEvent.click(reading);
    await expect(reading).toBeChecked();
  },
});
