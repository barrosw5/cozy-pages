import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { dismissWriteError, reportWriteError } from "@/lib/writeErrors";
import { WriteErrorNotice } from "./WriteErrorNotice";

const meta = preview.meta({
  title: "Shared/WriteErrorNotice",
  component: WriteErrorNotice,
  parameters: { layout: "fullscreen" },
});

/** Nothing has gone wrong: nothing shows. */
export const Quiet = meta.story({
  beforeEach: () => {
    dismissWriteError();
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toBeEmptyDOMElement();
  },
});

/** The database rules refused a change: it says so. */
export const Refused = meta.story({
  beforeEach: () => {
    reportWriteError({ code: "permission-denied" });
    return dismissWriteError;
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      /recusou|refused/,
    );
  },
});

/** Any other failure. */
export const Failed = meta.story({
  beforeEach: () => {
    reportWriteError(new Error("boom"));
    return dismissWriteError;
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      /Não foi possível guardar|could not be saved/,
    );
  },
});

/** Dismissing it makes it go away. */
export const Dismisses = meta.story({
  tags: ["!dev"],
  beforeEach: () => {
    reportWriteError({ code: "permission-denied" });
    return dismissWriteError;
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Fechar|Dismiss/ }),
    );
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  beforeEach: () => {
    reportWriteError({ code: "permission-denied" });
    return dismissWriteError;
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});
