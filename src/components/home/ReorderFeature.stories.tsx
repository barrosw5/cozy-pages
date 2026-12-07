import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ReorderFeature } from "./ReorderFeature";

const meta = preview.meta({
  title: "Home/ReorderFeature",
  component: ReorderFeature,
  parameters: { layout: "fullscreen" },
});

const titles = (canvas: { getAllByRole: (role: string) => HTMLElement[] }) =>
  canvas.getAllByRole("listitem").map((li) => li.textContent);

/** Four covers to drag. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
  },
});

/** Alt and the arrows move the book that has focus. */
export const MovesWithTheKeyboard = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    const before = titles(canvas);
    canvas.getAllByRole("listitem")[0]!.focus();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await waitFor(() => expect(titles(canvas)[1]).toBe(before[0]));
  },
});

/** Dragging one cover onto another puts it in that place. */
export const DragsACover = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    const before = titles(canvas);
    const cards = canvas.getAllByRole("listitem");
    const from = cards[0]!.getBoundingClientRect();
    const to = cards[2]!.getBoundingClientRect();
    const a = { clientX: from.x + from.width / 2, clientY: from.y + 30 };
    const b = { clientX: to.x + to.width / 2, clientY: to.y + 30 };
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: cards[0]!, coords: a },
      { coords: { clientX: a.clientX + 20, clientY: a.clientY + 20 } },
      { coords: b },
      { keys: "[/MouseLeft]", coords: b },
    ]);
    await waitFor(() => expect(titles(canvas)[2]).toBe(before[0]));
  },
});
