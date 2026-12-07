import { fn, expect, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Dropdown } from "./Dropdown";

const options = [
  { value: "romance", label: "Romance", selected: false },
  { value: "history", label: "History", selected: false },
  { value: "poetry", label: "Poetry", selected: false },
];

const meta = preview.meta({
  title: "UI/Dropdown",
  component: Dropdown,
  args: { label: "Genre", summary: "", options, onChoose: fn() },
});

/** Nothing chosen. */
export const Closed = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /Genre/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  },
});

/** Something is chosen: it shows on the button. */
export const Chosen = meta.story({
  args: {
    summary: "Romance",
    options: options.map((o) => ({ ...o, selected: o.value === "romance" })),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /Romance/ })).toBeVisible();
  },
});

/** As a form field: as wide as its column, showing only what is chosen (its name is the label above). */
export const Field = meta.story({
  args: { variant: "field", summary: "", placeholder: "Choose a genre" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /Genre/ });
    await expect(button).toHaveTextContent("Choose a genre");
    // It fills the width of its container.
    await expect(button.getBoundingClientRect().width).toBeCloseTo(
      button.parentElement!.getBoundingClientRect().width,
      0,
    );
  },
});

/** The solid look over the shelf: its background is opaque, so it reads over any picture. */
export const SolidOverThePicture = meta.story({
  decorators: [
    (Story) => (
      <div className="bg-wood p-6">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const background = getComputedStyle(
      canvas.getByRole("button", { name: /Genre/ }),
    ).backgroundColor;
    // Not transparent.
    await expect(background).not.toMatch(/rgba\(.*, 0\)|transparent/);
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeVisible();
  },
});

/** Clicking opens the list, and choosing an option calls back and closes it. */
export const OpensAndChooses = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Genre/ }));
    await userEvent.click(canvas.getByRole("option", { name: "History" }));
    await expect(args.onChoose).toHaveBeenCalledWith("history");
    await waitFor(() => expect(canvas.queryByRole("listbox")).toBeNull());
  },
});

/** The keyboard works: arrows move, Enter chooses, Escape closes and focus goes back to the button. */
export const Keyboard = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: /Genre/ });
    button.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("listbox")).toBeVisible();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args.onChoose).toHaveBeenCalledWith("history");
    await waitFor(() => expect(canvas.queryByRole("listbox")).toBeNull());
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{Escape}");
    await waitFor(() => expect(canvas.queryByRole("listbox")).toBeNull());
    await expect(button).toHaveFocus();
  },
});

/** A click outside closes the list. */
export const ClosesOnOutsideClick = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Genre/ }));
    await expect(canvas.getByRole("listbox")).toBeVisible();
    await userEvent.click(canvasElement.ownerDocument.body);
    await waitFor(() => expect(canvas.queryByRole("listbox")).toBeNull());
  },
});

/** With several choices allowed, the list stays open after choosing. */
export const Multiple = meta.story({
  tags: ["!dev"],
  args: { multiple: true, label: "Status" },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Status/ }));
    await userEvent.click(canvas.getByRole("option", { name: "Romance" }));
    await userEvent.click(canvas.getByRole("option", { name: "Poetry" }));
    await expect(args.onChoose).toHaveBeenCalledTimes(2);
    await expect(canvas.getByRole("listbox")).toBeVisible();
    await expect(canvas.getByRole("listbox")).toHaveAttribute(
      "aria-multiselectable",
      "true",
    );
  },
});
