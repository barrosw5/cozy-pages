import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { GenrePicker } from "./GenrePicker";

const meta = preview.meta({
  title: "Book/GenrePicker",
  component: GenrePicker,
  args: { value: "", invalid: false, onChange: fn() },
});

const button = (canvas: {
  getByRole: (r: string, o?: object) => HTMLElement;
}) => canvas.getByRole("button", { name: /Géneros|Genres/ });

/** Nothing chosen: a dropdown that says what it is for, and how many can be chosen. */
export const Empty = meta.story({
  play: async ({ canvas }) => {
    await expect(button(canvas)).toBeVisible();
    await expect(canvas.getByText(/até 10|up to 10/)).toBeVisible();
  },
});

/** One or two chosen: their names (in the page's language) are on the button. */
export const Chosen = meta.story({
  args: { value: "novel,classic" },
  play: async ({ canvas }) => {
    await expect(button(canvas)).toHaveTextContent(
      /Romance.*Clássico|Novel.*Classic/,
    );
  },
});

/** Three or more: only how many. */
export const Many = meta.story({
  args: { value: "novel,classic,poetry,history" },
  play: async ({ canvas }) => {
    await expect(button(canvas)).toHaveTextContent(/4 escolhidos|4 chosen/);
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { value: "fantasy" },
});

/** Ticking genres adds them, ticking again takes them away, and the list stays open. */
export const TicksGenres = meta.story({
  tags: ["!dev"],
  render: (args) => {
    const [value, setValue] = useState("");
    return (
      <GenrePicker
        {...args}
        value={value}
        onChange={(v) => {
          setValue(v);
          args.onChange(v);
        }}
      />
    );
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(button(canvas));
    await userEvent.click(
      canvas.getByRole("option", { name: /^(Romance|Novel)$/ }),
    );
    await userEvent.click(
      canvas.getByRole("option", { name: /Poesia|Poetry/ }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith("novel,poetry");
    await userEvent.click(
      canvas.getByRole("option", { name: /^(Romance|Novel)$/ }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith("poetry");
    await expect(canvas.getByRole("listbox")).toBeVisible();
  },
});
