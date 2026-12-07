import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { LanguageToggle } from "./LanguageToggle";

const meta = preview.meta({
  title: "Shared/LanguageToggle",
  component: LanguageToggle,
});

/** The switch shows both languages and is one link to the other one, named in that language. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: /English|Português/ });
    await expect(link).toBeVisible();
    await expect(link).toHaveTextContent(/pt/i);
    await expect(link).toHaveTextContent(/en/i);
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
