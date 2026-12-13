import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { GenreRow } from "./GenreRow";

const meta = preview.meta({
  title: "Genres/GenreRow",
  component: GenreRow,
  decorators: [
    (Story) => (
      <ul>
        <Story />
      </ul>
    ),
  ],
  args: {
    option: {
      id: "poetry",
      name: "Poesia",
      custom: false,
      renamed: false,
      hidden: false,
    },
    count: 3,
    canEdit: true,
    editing: null,
    onRename: fn(),
    onRenameChange: fn(),
    onRenameSave: fn(),
    onRenameCancel: fn(),
    onResetName: fn(),
    onRemove: fn(),
  },
});

/** A type of the app: its books, and rename and remove. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/Poesia/)[0]).toBeVisible();
    await expect(canvas.getAllByRole("button")).toHaveLength(2);
  },
});

/** A type of the app she renamed: it can get its original name back. */
export const Renamed = meta.story({
  args: {
    option: {
      id: "lovestory",
      name: "Romance picante",
      custom: false,
      renamed: true,
      hidden: false,
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(3);
  },
});

/** A type she made, with no books yet. */
export const Mine = meta.story({
  args: {
    option: {
      id: "c-zines000",
      name: "Zines",
      custom: true,
      renamed: false,
      hidden: false,
    },
    count: 0,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/Zines/)[0]).toBeVisible();
  },
});

/** Being renamed: the row is the name field. */
export const Renaming = meta.story({
  args: { editing: { name: "Poesia", error: null } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveValue("Poesia");
  },
});

/** Signed out: the list can be read, not changed. */
export const ReadOnly = meta.story({
  args: { canEdit: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
