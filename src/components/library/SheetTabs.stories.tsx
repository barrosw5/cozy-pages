import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SheetTabs } from "./SheetTabs";

const meta = preview.meta({
  title: "Library/SheetTabs",
  component: SheetTabs,
  args: { id: "tabs", value: "shelf", onChange: fn() },
  // The tabs name the pages they control, so the pages must exist.
  decorators: [
    (Story) => (
      <>
        <Story />
        {["shelf", "list", "stats"].map((sheet) => (
          <div
            key={sheet}
            hidden
            role="tabpanel"
            id={`tabs-panel-${sheet}`}
            aria-labelledby={`tabs-tab-${sheet}`}
          />
        ))}
      </>
    ),
  ],
});

/** The shelves are chosen. */
export const Shelf = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("tab")).toHaveLength(3);
    await expect(
      canvas.getByRole("tab", { name: /Estante|Shelves/ }),
    ).toHaveAttribute("aria-selected", "true");
  },
});

/** The list is chosen. */
export const List = meta.story({
  args: { value: "list" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("tab", { name: /Lista|List/ }),
    ).toHaveAttribute("aria-selected", "true");
  },
});

/** Choosing a tab tells the page. */
export const Chooses = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("tab", { name: /Estatísticas|Statistics/ }),
    );
    await expect(args.onChange).toHaveBeenCalledWith("stats");
  },
});

/** The arrow keys go to the next and the previous tab, round the ends. */
export const ArrowKeys = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    canvas.getByRole("tab", { name: /Estante|Shelves/ }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(args.onChange).toHaveBeenLastCalledWith("list");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(args.onChange).toHaveBeenLastCalledWith("stats");
  },
});
