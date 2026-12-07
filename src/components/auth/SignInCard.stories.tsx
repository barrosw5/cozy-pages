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

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  decorators: [withAuth({ status: "signedOut" })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeEnabled();
  },
});

/** Just before the page flips to light text at dawn: the contrast must hold on this side. */
export const Dawn = meta.story({
  globals: { time: "dawn" },
  decorators: [withAuth({ status: "signedOut" })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeEnabled();
  },
});

/** Just after the page flips to dark text at dusk: the contrast must hold on this side. */
export const Dusk = meta.story({
  globals: { time: "dusk" },
  decorators: [withAuth({ status: "signedOut" })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeEnabled();
  },
});
