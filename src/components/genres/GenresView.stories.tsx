import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import type { GenresPageState } from "@/hooks/useGenresPage";
import type { GenreOption } from "@/lib/genreCatalog";
import { GenresView } from "./GenresView";

/** A few types: one of the app, one she renamed, one of her own. */
const shown: GenreOption[] = [
  {
    id: "c-zines000",
    name: "Zines",
    custom: true,
    renamed: false,
    hidden: false,
  },
  {
    id: "c-autofic0",
    name: "Autoficção",
    custom: true,
    renamed: false,
    hidden: false,
  },
  {
    id: "lovestory",
    name: "Romance picante",
    custom: false,
    renamed: true,
    hidden: false,
  },
];
const hidden: GenreOption[] = [
  {
    id: "cooking",
    name: "Receitas",
    custom: false,
    renamed: false,
    hidden: true,
  },
];

/** The page's state, as `useGenresPage` gives it, with nothing happening. */
function state(overrides: Partial<GenresPageState> = {}): GenresPageState {
  return {
    loading: false,
    canEdit: true,
    shown,
    hidden: [],
    countOf: () => 2,
    added: {
      open: false,
      name: "",
      error: null,
      start: fn(),
      cancel: fn(),
      change: fn(),
      save: fn(),
    },
    editing: null,
    startRename: fn(),
    changeRename: fn(),
    cancelRename: fn(),
    saveRename: fn(),
    resetName: fn(),
    restore: fn(),
    removing: null,
    askRemove: fn(),
    cancelRemove: fn(),
    confirmRemove: fn(),
    ...overrides,
  };
}

const meta = preview.meta({
  title: "Genres/GenresView",
  component: GenresView,
  parameters: { layout: "fullscreen" },
  args: { page: state() },
});

/** Her list, with a button to make a type. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
});

/** Loading her types. */
export const Loading = meta.story({
  args: { page: state({ loading: true }) },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("heading", { level: 1 })).toBeNull();
  },
});

/** Types she removed, which can come back. */
export const WithHiddenTypes = meta.story({
  args: { page: state({ hidden }) },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(2);
  },
});

/** Making a new type: the name field is open. */
export const Adding = meta.story({
  args: {
    page: state({
      added: { ...state().added, open: true, name: "Poesia visual" },
    }),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("textbox")[0]).toHaveValue(
      "Poesia visual",
    );
  },
});

/** Renaming a type, with a name already on her list. */
export const RenamingTaken = meta.story({
  args: {
    page: state({
      editing: { id: "c-zines000", name: "Autoficção", error: "taken" },
    }),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});

/** Removing a type: it asks first. */
export const AskingToRemove = meta.story({
  args: { page: state({ removing: shown[0]! }) },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole("alertdialog", { hidden: true }),
    ).toBeInTheDocument();
  },
});

/** Read only (nobody signed in): no buttons to change the list. */
export const ReadOnly = meta.story({
  args: { page: state({ canEdit: false }) },
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { page: state({ hidden }) },
});
