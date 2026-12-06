import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { signedInState, withAuth } from "../fixtures/auth";
import { AccountPanel } from "./AccountPanel";

const meta = preview.meta({
  title: "Auth/AccountPanel",
  component: AccountPanel,
});

/** Signed in: shows the uid and the sign-out button. */
export const SignedIn = meta.story({
  decorators: [withAuth(signedInState)],
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/example-uid-123/)).toBeVisible();
    await expect(canvas.getByRole("button")).toBeVisible();
  },
});

/** Signed out: shows nothing. */
export const SignedOut = meta.story({
  decorators: [withAuth({ status: "signedOut" })],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

/** The dark theme. */
export const Dark = meta.story({
  globals: { theme: "dark" },
  decorators: [withAuth(signedInState)],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeVisible();
  },
});
