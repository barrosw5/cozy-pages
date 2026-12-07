import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { StatusChips } from "./StatusChips";

const meta = preview.meta({
  title: "Shared/StatusChips",
  component: StatusChips,
  args: { name: "status", label: "Status", value: "owned", onChange: fn() },
});

/** The four statuses with one chosen. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("radio")).toHaveLength(4);
    await expect(
      canvas.getByRole("radio", { name: /Tenho|Owned/ }),
    ).toBeChecked();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Choosing another status tells the page. */
export const PicksAStatus = meta.story({
  tags: ["!dev"],
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return (
      <StatusChips
        {...args}
        value={value}
        onChange={(s) => {
          setValue(s);
          args.onChange(s);
        }}
      />
    );
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /A ler|Reading/ }));
    await expect(args.onChange).toHaveBeenCalledWith("reading");
    await expect(
      canvas.getByRole("radio", { name: /A ler|Reading/ }),
    ).toBeChecked();
  },
});
