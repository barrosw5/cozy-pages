import preview from "../../../.storybook/preview";
import { expect } from "storybook/test";
import { Welcome } from "./Welcome";

const meta = preview.meta({
  title: "Shared/Welcome",
  component: Welcome,
  parameters: { layout: "fullscreen" },
});

/** Estado normal: título e frase de apresentação, no idioma escolhido na barra. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
  },
});
