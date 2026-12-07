import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { withAuth } from "../fixtures/auth";
import { SignedInRedirect } from "./SignedInRedirect";

const meta = preview.meta({
  title: "Home/SignedInRedirect",
  component: SignedInRedirect,
});

/** Without a session it shows nothing and stays on the page. */
export const SignedOut = meta.story({
  decorators: [withAuth({ status: "signedOut" })],
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toBeEmptyDOMElement();
  },
});
