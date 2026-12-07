import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DemoLibrary } from "./DemoLibrary";

const meta = preview.meta({
  title: "Library/DemoLibrary",
  component: DemoLibrary,
  parameters: { layout: "fullscreen" },
});

/** "Try it": the library with sample books, a note that nothing is saved, and the way to sign in. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(
        /não fica guardado|Nothing you change is saved|não é guardado|não são guardadas/i,
      ),
    ).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: /Entrar|Sign in/ }),
    ).toBeVisible();
  },
});
