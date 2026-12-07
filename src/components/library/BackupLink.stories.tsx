import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { BackupLink } from "./BackupLink";

const meta = preview.meta({
  title: "Library/BackupLink",
  component: BackupLink,
});

/** The link to the import and backup page. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: /Importar|Import/ }),
    ).toHaveAttribute("href", expect.stringContaining("/library/backup"));
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
