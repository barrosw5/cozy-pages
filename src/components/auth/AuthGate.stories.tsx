import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { signedInState, withAuth } from "../fixtures/auth";
import { AuthGate } from "./AuthGate";

const meta = preview.meta({
  title: "Auth/AuthGate",
  component: AuthGate,
  args: { children: <p data-testid="private">Private content</p> },
});

/** Checking the session: the content is not shown yet. */
export const Loading = meta.story({
  decorators: [withAuth({ status: "loading" })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
    await expect(canvas.queryByTestId("private")).toBeNull();
  },
});

/** Signed in: the content is shown. */
export const SignedIn = meta.story({
  decorators: [withAuth(signedInState)],
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("private")).toBeVisible();
  },
});

/** Checking the session, in the dark theme. */
export const Night = meta.story({
  globals: { time: "night" },
  decorators: [withAuth({ status: "loading" })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
  },
});
