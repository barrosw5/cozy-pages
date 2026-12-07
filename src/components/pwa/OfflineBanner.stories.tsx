import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { OfflineBanner } from "./OfflineBanner";

const meta = preview.meta({
  title: "Pwa/OfflineBanner",
  component: OfflineBanner,
  parameters: { layout: "fullscreen" },
});

/** No connection: the app keeps working, and says where changes go. */
export const Offline = meta.story({
  args: { offline: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      /sem internet|offline/i,
    );
  },
});

/** Online: nothing shows. */
export const Online = meta.story({
  args: { offline: false },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toBeEmptyDOMElement();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { offline: true },
});
