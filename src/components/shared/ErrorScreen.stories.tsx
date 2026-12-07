import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ErrorScreen } from "./ErrorScreen";

const meta = preview.meta({
  title: "Shared/ErrorScreen",
  component: ErrorScreen,
  parameters: { layout: "fullscreen" },
  args: {
    title: "Something went wrong",
    message: "This page could not be shown. Your books are safe.",
    homeLabel: "Go to the start",
    homeHref: "/en",
    retryLabel: "Try again",
    onRetry: fn(),
  },
});

/** An error: what happened, "try again", and a way back. It is a page of its own (a `main` with an `h1`). */
export const Error = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("main")).toBeVisible();
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Something went wrong" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: "Go to the start" }),
    ).toHaveAttribute("href", "/en");
  },
});

/** A page that does not exist: only a way back (trying again would not help). */
export const NotFound = meta.story({
  args: {
    title: "This page does not exist",
    message: "The address may be wrong.",
    retryLabel: undefined,
    onRetry: undefined,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.getByRole("link")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Try again" }),
    ).toBeVisible();
  },
});

/** "Try again" asks the page to draw itself again. */
export const Retries = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(args.onRetry).toHaveBeenCalledTimes(1);
  },
});
