import { expect, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Hero } from "./Hero";

const meta = preview.meta({
  title: "Home/Hero",
  component: Hero,
  parameters: { layout: "fullscreen" },
});

/** The first screen: one h1, two actions and the real 3D shelf. */
export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await expect(
      canvas.getByRole("link", { name: /Experimentar|Try it/ }),
    ).toBeVisible();
    await waitFor(
      () => expect(canvasElement.querySelector("canvas")).toBeTruthy(),
      { timeout: 30000 },
    );
  },
});

/** At night: the lamp lights the shelf. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
  },
});
