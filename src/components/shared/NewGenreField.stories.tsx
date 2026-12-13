import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { NewGenreField } from "./NewGenreField";

const meta = preview.meta({
  title: "Shared/NewGenreField",
  component: NewGenreField,
  args: {
    name: "",
    error: null,
    onChange: fn(),
    onSave: fn(),
    onCancel: fn(),
  },
});

/** Empty, ready for a name. */
export const Empty = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: /tipo novo|new type/ }),
    ).toHaveValue("");
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
});

/** A name already on her list: it says so. */
export const Taken = meta.story({
  args: { name: "Zines", error: "taken" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
    await expect(canvas.getByRole("textbox")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
});

/** Renaming a type: the field starts with its name. */
export const Renaming = meta.story({
  args: { name: "Romance hot" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveValue("Romance hot");
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { name: "Zines" },
});
