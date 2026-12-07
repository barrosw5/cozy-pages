import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SkyFeature } from "./SkyFeature";

const meta = preview.meta({
  title: "Home/SkyFeature",
  component: SkyFeature,
  parameters: { layout: "fullscreen" },
});

/** The hours to try, and the sun on its arc. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("radio")).toHaveLength(5);
    await expect(
      canvas.getByRole("radio", { name: /Agora|Now/ }),
    ).toBeChecked();
  },
});

/** Choosing the night moves the moon to its place and shows the hour. */
export const PicksTheNight = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /Noite|Night/ }));
    await expect(await canvas.findByText("23:00")).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: /Manhã|Morning/ }));
    await expect(await canvas.findByText("08:00")).toBeVisible();
  },
});
