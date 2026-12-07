import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ShareLinkPanel } from "./ShareLinkPanel";

const URL = "https://cozy-pages.example/en/w/abcdefghijklmnopqrstuv";

const meta = preview.meta({
  title: "Share/ShareLinkPanel",
  component: ShareLinkPanel,
  args: {
    view: { share: null, count: 3, demo: false, busy: false, failed: false },
    url: null,
    onStart: fn(),
    onStop: fn(),
    copyText: fn(async () => {}),
  },
});

/** Not sharing yet: how many books would be shared, and the button to make the link. */
export const NotSharing = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Criar um link|Make a link/ }),
    ).toBeEnabled();
  },
});

/** Sharing: the link to send, "Copy" and "Stop sharing". */
export const Sharing = meta.story({
  args: {
    view: {
      share: { id: "abcdefghijklmnopqrstuv", createdAt: 1 },
      count: 3,
      demo: false,
      busy: false,
      failed: false,
    },
    url: URL,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: /link para enviar|link to send/i }),
    ).toHaveValue(URL);
    await expect(
      canvas.getByRole("button", { name: /Deixar de partilhar|Stop sharing/ }),
    ).toBeVisible();
  },
});

/** The share is still being read. */
export const Loading = meta.story({
  args: {
    view: {
      share: undefined,
      count: 0,
      demo: false,
      busy: false,
      failed: false,
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
  },
});

/** Only the demo books: nothing of hers to share. */
export const Demo = meta.story({
  args: {
    view: { share: null, count: 0, demo: true, busy: false, failed: false },
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

/** Something failed. */
export const Failed = meta.story({
  args: {
    view: { share: null, count: 3, demo: false, busy: false, failed: true },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: {
    view: {
      share: { id: "abcdefghijklmnopqrstuv", createdAt: 1 },
      count: 3,
      demo: false,
      busy: false,
      failed: false,
    },
    url: URL,
  },
});

/** Making the link, copying it and stopping send their events. */
export const Interacts = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Criar um link|Make a link/ }),
    );
    await expect(args.onStart).toHaveBeenCalledTimes(1);
  },
});

/** Copying puts the link on the clipboard and says so. */
export const CopiesTheLink = meta.story({
  tags: ["!dev"],
  args: {
    view: {
      share: { id: "abcdefghijklmnopqrstuv", createdAt: 1 },
      count: 3,
      demo: false,
      busy: false,
      failed: false,
    },
    url: URL,
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Copiar o link|Copy the link/ }),
    );
    await expect(args.copyText).toHaveBeenCalledWith(URL);
    await expect(
      await canvas.findByText(/Link copiado|Link copied/),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: /Deixar de partilhar|Stop sharing/ }),
    );
    await expect(args.onStop).toHaveBeenCalledTimes(1);
  },
});
