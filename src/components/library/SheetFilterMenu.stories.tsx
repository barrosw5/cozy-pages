import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SheetFilterMenu } from "./SheetFilterMenu";

const meta = preview.meta({
  title: "Library/SheetFilterMenu",
  component: SheetFilterMenu,
  args: {
    filter: { kind: "all" },
    kinds: ["all", "read", "tbr"],
    years: [2026, 2025],
    onChange: fn(),
  },
});

/** Every book she has. */
export const All = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Mostrar|Show/ }),
    ).toHaveTextContent(/Todos os que tenho|Everything I have/);
  },
});

/** A year is chosen. */
export const Year = meta.story({
  args: { filter: { kind: "year", year: 2026 } },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Mostrar|Show/ }),
    ).toHaveTextContent(/2026/);
  },
});

/** The list's menu has the reading and wishlist choices too. */
export const ListChoices = meta.story({
  args: { kinds: ["all", "reading", "tbr", "read", "wishlist"], years: [] },
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Mostrar|Show/ }));
    await expect(canvas.getAllByRole("option")).toHaveLength(5);
  },
});

/** Choosing a year tells the page which one. */
export const ChoosesAYear = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Mostrar|Show/ }));
    await userEvent.click(await canvas.findByRole("option", { name: /2025/ }));
    await expect(args.onChange).toHaveBeenCalledWith({
      kind: "year",
      year: 2025,
    });
  },
});
