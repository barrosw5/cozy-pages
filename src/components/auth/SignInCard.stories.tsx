import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { withAuth } from "../fixtures/auth";
import { SignInCard } from "./SignInCard";

const meta = preview.meta({
  title: "Auth/SignInCard",
  component: SignInCard,
  parameters: { layout: "fullscreen" },
});

/** Signed out: the sign-in button is enabled. */
export const Default = meta.story({
  decorators: [withAuth({ status: "signedOut" })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeEnabled();
  },
});

/** Checking the session: the button is disabled. */
export const Loading = meta.story({
  decorators: [withAuth({ status: "loading" })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
});

/** The sign-in failed: a warning is shown. */
export const Error = meta.story({
  decorators: [withAuth({ status: "signedOut" }, { signInFailed: true })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});

/** The dark theme. */
export const Dark = meta.story({
  globals: { theme: "dark" },
  decorators: [withAuth({ status: "signedOut" })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeEnabled();
  },
});
