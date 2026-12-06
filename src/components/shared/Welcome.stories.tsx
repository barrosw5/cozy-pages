import preview from "../../../.storybook/preview";
import { expect } from "storybook/test";
import { Welcome } from "./Welcome";

const meta = preview.meta({
  title: "Shared/Welcome",
  component: Welcome,
  parameters: { layout: "fullscreen" },
});

/** Default state: title and tagline, in the language picked in the toolbar. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
  },
});

/** The dark theme. */
export const Dark = meta.story({
  globals: { theme: "dark" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
  },
});
