import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { withGenres } from "../fixtures/genres";
import { GenrePicker } from "./GenrePicker";

const meta = preview.meta({
  title: "Book/GenrePicker",
  component: GenrePicker,
  args: { value: "", invalid: false, onChange: fn() },
});

const button = (canvas: {
  getByRole: (r: string, o?: object) => HTMLElement;
}) => canvas.getByRole("button", { name: /Tipo|Type/ });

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
      /Romance.*(Clássico|Classic)/,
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

/** Signed out (the demo): the list of the app, and no way to make a type. */
export const ListOfTheApp = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: /Criar|Create/ }),
    ).toBeNull();
  },
});

/** Her own list: her names, her types, and the ones she hid are not offered. */
export const HerTypes = meta.story({
  decorators: [withGenres()],
  args: { value: "lovestory,c-zines000" },
  play: async ({ canvas }) => {
    await expect(button(canvas)).toHaveTextContent("Romance picante, Zines");
    await expect(
      canvas.getByRole("button", { name: /Criar um tipo|Create a type/ }),
    ).toBeVisible();
  },
});

/** A book with a type she hid since: it stays, so it can be unticked. */
export const HiddenTypeOnTheBook = meta.story({
  decorators: [withGenres()],
  args: { value: "cooking" },
  play: async ({ canvas }) => {
    await expect(button(canvas)).toHaveTextContent(/Culinária|Cooking/);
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

/** Her list hides what she hid, and a new type made in place is ticked on the book. */
export const MakesATypeInPlace = meta.story({
  tags: ["!dev"],
  decorators: [withGenres()],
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
    await expect(
      canvas.queryByRole("option", { name: /Culinária|Cooking/ }),
    ).toBeNull();
    await expect(canvas.getByRole("option", { name: "Zines" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(
      canvas.getByRole("button", { name: /Criar um tipo|Create a type/ }),
    );
    const field = canvas.getByRole("textbox", { name: /tipo novo|new type/ });
    // A name already on her list is refused.
    await userEvent.type(field, "zines{Enter}");
    await expect(canvas.getByRole("alert")).toBeVisible();
    await userEvent.clear(field);
    await userEvent.type(field, "Poesia visual{Enter}");
    await expect(args.onChange).toHaveBeenLastCalledWith("c-newtype0");
  },
});
