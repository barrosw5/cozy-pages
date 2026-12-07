import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { RatingInput } from "./RatingInput";

const meta = preview.meta({
  title: "Book/RatingInput",
  component: RatingInput,
  args: { value: "", label: "My rating", onChange: fn() },
});

/** Not rated: five empty stars and no clear button. */
export const NotRated = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("radio")).toHaveLength(5);
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

/** Rated four: four filled stars, each read out in words, and a way to clear it. */
export const Rated = meta.story({
  args: { value: "4" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: /4 em 5|4 out of 5/ }),
    ).toBeChecked();
    await expect(
      canvas.getByRole("button", { name: /Tirar a avaliação|Clear rating/ }),
    ).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { value: "2" },
});

/** Choosing a star sets the rating, and clearing takes it away. */
export const SetsAndClears = meta.story({
  tags: ["!dev"],
  render: (args) => {
    const [value, setValue] = useState("");
    return (
      <RatingInput
        {...args}
        value={value}
        onChange={(r) => {
          setValue(r);
          args.onChange(r);
        }}
      />
    );
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("radio", { name: /3 em 5|3 out of 5/ }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith("3");
    await userEvent.click(
      canvas.getByRole("button", { name: /Tirar a avaliação|Clear rating/ }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith("");
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});
