import { expect } from "storybook/test";
import { useEffect } from "react";
import preview from "../../../.storybook/preview";
import { dismissToast, showToast, type ToastKind } from "@/lib/toast";
import { Toast } from "./Toast";

/** Shows a message as the page opens (the real app shows one after a save). */
function Showing({ kind }: { kind: ToastKind }) {
  useEffect(() => {
    showToast(kind);
    return dismissToast;
  }, [kind]);
  return <Toast />;
}

const meta = preview.meta({
  title: "Shared/Toast",
  component: Showing,
  parameters: { layout: "fullscreen" },
  args: { kind: "saved" },
});

/** "Saved": a check and one word. */
export const Saved = meta.story({
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("status")).toHaveTextContent(
      /Guardado|Saved/,
    );
  },
});

/** Saved with no connection: it says the change is on the device and will be sent. */
export const SavedOffline = meta.story({
  args: { kind: "savedOffline" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("status")).toHaveTextContent(
      /aparelho|device/,
    );
  },
});

/** A new book. */
export const Added = meta.story({ args: { kind: "added" } });

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
