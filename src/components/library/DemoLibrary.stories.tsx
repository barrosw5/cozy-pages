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

/** Regression: shown in a window on the home page, the library keeps the height of its frame (everything inside it is laid over the picture, so without a height it collapsed to nothing on a phone). */
export const KeepsTheHeightOfItsFrame = meta.story({
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex h-128 flex-col overflow-hidden rounded-card border border-border md:h-144">
      <DemoLibrary embedded />
    </div>
  ),
  play: async ({ canvas }) => {
    const page = canvas.getByRole("tabpanel");
    await expect(page.getBoundingClientRect().height).toBeGreaterThan(300);
  },
});
