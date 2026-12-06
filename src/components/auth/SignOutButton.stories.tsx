import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { signedInState, withAuth } from "../fixtures/auth";
import { SignOutButton } from "./SignOutButton";

const meta = preview.meta({
  title: "Auth/SignOutButton",
  component: SignOutButton,
});

/** Signed in: the button is there. */
export const Default = meta.story({
  decorators: [withAuth(signedInState)],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeEnabled();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  decorators: [withAuth(signedInState)],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeVisible();
  },
});

const signOut = fn(async () => {});

/** Clicking signs the person out. */
export const SignsOut = meta.story({
  tags: ["!dev"],
  decorators: [withAuth(signedInState, { signOut })],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button"));
    await expect(signOut).toHaveBeenCalledTimes(1);
  },
});
