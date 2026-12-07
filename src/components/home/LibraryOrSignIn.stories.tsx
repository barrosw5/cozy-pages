import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { signedInState, withAuth } from "../fixtures/auth";
import { LibraryOrSignIn } from "./LibraryOrSignIn";

const meta = preview.meta({
  title: "Home/LibraryOrSignIn",
  component: LibraryOrSignIn,
});

/** A visitor is offered "Sign in". */
export const SignedOut = meta.story({
  decorators: [withAuth({ status: "signedOut" })],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: /Entrar|Sign in/ }),
    ).toHaveAttribute("href", expect.stringContaining("/login"));
  },
});

/** Someone signed in is offered the way back to the library. */
export const SignedIn = meta.story({
  decorators: [withAuth(signedInState)],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: /biblioteca|library/i }),
    ).toHaveAttribute("href", expect.stringContaining("/library"));
  },
});
