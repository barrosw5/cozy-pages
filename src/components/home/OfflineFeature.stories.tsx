import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { OfflineFeature } from "./OfflineFeature";

const meta = preview.meta({
  title: "Home/OfflineFeature",
  component: OfflineFeature,
  parameters: { layout: "fullscreen" },
});

/** Offline, with the one book that has not synced yet marked. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(
      canvas.getByText(/Ainda não sincronizado|Not synced yet/),
    ).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
});
