import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SignOutButton } from "../auth/SignOutButton";
import { signedInState, withAuth } from "../fixtures/auth";
import { AccountMenu } from "./AccountMenu";
import { BackupLink } from "./BackupLink";

const meta = preview.meta({
  title: "Library/AccountMenu",
  component: AccountMenu,
  decorators: [withAuth(signedInState)],
  args: {
    name: "Ana",
    children: (
      <>
        <BackupLink />
        <SignOutButton />
      </>
    ),
  },
});

const account = (canvas: {
  getByRole: (r: string, o?: object) => HTMLElement;
}) => canvas.getByRole("button", { name: /Conta|Account/ });

/** Closed: a round button with the initial of her name. */
export const Closed = meta.story({
  play: async ({ canvas }) => {
    await expect(account(canvas)).toHaveTextContent("A");
    await expect(account(canvas)).toHaveAttribute("aria-expanded", "false");
  },
});

/** Without a name, a person icon shows instead of an initial. */
export const NoName = meta.story({
  args: { name: null },
  play: async ({ canvas }) => {
    await expect(account(canvas)).toHaveAccessibleName(/Conta|Account/);
  },
});

/** Open: the menu lists its items. */
export const Open = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(account(canvas));
    await expect(account(canvas)).toHaveAttribute("aria-expanded", "true");
    await expect(
      canvas.getByRole("link", { name: /Importar|Import/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Sair|Sign out/ }),
    ).toBeVisible();
  },
});

/** Regression: an item marked `data-keep-open` (the language switch, which slides before the page changes) does not close the menu; closing it removed the switch before it could finish, so it did nothing. Other items close it. */
export const KeepsTheMenuOpenForTheLanguageSwitch = meta.story({
  tags: ["!dev"],
  args: {
    children: (
      <>
        <div data-keep-open>
          <button type="button">Keep</button>
        </div>
        <button type="button">Other</button>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await userEvent.click(account(canvas));
    await userEvent.click(canvas.getByRole("button", { name: "Keep" }));
    await expect(canvas.getByRole("button", { name: "Keep" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Other" }));
    await expect(canvas.queryByRole("button", { name: "Keep" })).toBeNull();
  },
});

/** Escape closes it and puts the focus back on the button. */
export const EscapeCloses = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(account(canvas));
    await userEvent.keyboard("{Escape}");
    await expect(account(canvas)).toHaveAttribute("aria-expanded", "false");
    await expect(account(canvas)).toHaveFocus();
  },
});
