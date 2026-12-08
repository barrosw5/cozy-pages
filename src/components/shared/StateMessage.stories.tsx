import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { buttonStyles } from "../ui/buttonStyles";
import { StateMessage } from "./StateMessage";

const meta = preview.meta({
  title: "Shared/StateMessage",
  component: StateMessage,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="flex min-h-svh flex-col">
        <Story />
      </div>
    ),
  ],
  args: { kind: "empty", children: "Nothing here yet." },
});

/** Waiting for something: announced politely. */
export const Loading = meta.story({
  args: { kind: "loading", children: "Loading…" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading…");
  },
});

/** Nothing to show. */
export const Empty = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Nothing here");
  },
});

/** It failed: announced at once, in the danger colour. */
export const Failed = meta.story({
  args: { kind: "error", children: "Could not load." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Could not load");
  },
});

/** An empty state that invites the next step. */
export const WithAction = meta.story({
  args: {
    action: (
      <button type="button" className={buttonStyles.primary}>
        Add a book
      </button>
    ),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Add a book" }),
    ).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
