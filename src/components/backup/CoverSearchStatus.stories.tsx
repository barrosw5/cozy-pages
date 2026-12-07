import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { CoverSearchStatus } from "./CoverSearchStatus";

const meta = preview.meta({
  title: "Backup/CoverSearchStatus",
  component: CoverSearchStatus,
  args: { state: { status: "idle" }, onStop: fn() },
});

/** Before any search, nothing shows. */
export const Idle = meta.story({
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toBeEmptyDOMElement();
  },
});

/** Looking for the covers, one book at a time. */
export const Running = meta.story({
  args: { state: { status: "running", done: 12, total: 40, found: 9 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Parar|Stop/ }),
    ).toBeEnabled();
  },
});

/** The search reached the end. */
export const Finished = meta.story({
  args: { state: { status: "finished", done: 40, total: 40, found: 31 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(/31/);
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

/** The search stopped because there is no connection. */
export const StoppedOffline = meta.story({
  args: {
    state: {
      status: "stopped",
      reason: "offline",
      done: 5,
      total: 40,
      found: 3,
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(/internet/i);
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { state: { status: "running", done: 1, total: 4, found: 1 } },
});

/** Stopping sends its event. */
export const Stops = meta.story({
  tags: ["!dev"],
  args: { state: { status: "running", done: 1, total: 4, found: 1 } },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Parar|Stop/ }));
    await expect(args.onStop).toHaveBeenCalledTimes(1);
  },
});
