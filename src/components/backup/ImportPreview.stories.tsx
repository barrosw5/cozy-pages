import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import {
  sheetPlan,
  sheetPlanWithDuplicates,
  sheetTable,
} from "../fixtures/backup";
import { ImportPreview } from "./ImportPreview";

const meta = preview.meta({
  title: "Backup/ImportPreview",
  component: ImportPreview,
  args: {
    kind: "csv",
    fileName: "livros.csv",
    plan: sheetPlan,
    headers: sheetTable.headers,
    columns: sheetTable.columns,
    skipped: [],
    includeDuplicates: false,
    onColumn: fn(),
    onIncludeDuplicates: fn(),
    onConfirm: fn(),
    onCancel: fn(),
  },
});

/** A sheet with a row without a title, a rating and an ISBN that cannot be read, and a repeated row. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/livros\.csv/)).toBeVisible();
    // Row 4 has no title: it is an error, with its spreadsheet row number.
    await expect(canvas.getByText(/(Linha|Row) 4/)).toBeVisible();
    await expect(canvas.getByText(/(Linha|Row) 3/)).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Juntar 3 livros|Add 3 books/ }),
    ).toBeEnabled();
  },
});

/** Books that are already in the library are left out unless she asks for them. */
export const WithDuplicates = meta.story({
  args: { plan: sheetPlanWithDuplicates },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("checkbox", { name: /repetidos|repeated/ }),
    ).not.toBeChecked();
    await expect(canvas.getByText(/Sapiens/)).toBeVisible();
  },
});

/** A restore has no columns to choose. */
export const Backup = meta.story({
  args: { kind: "backup", fileName: "cozypages-2026-12-07.json", skipped: [3] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/^(Colunas|Columns)$/)).toBeNull();
    await expect(canvas.getByRole("status")).toBeVisible();
  },
});

/** Nothing can be added. */
export const NothingToAdd = meta.story({
  args: {
    plan: {
      rows: [],
      counts: { read: 0, ready: 0, duplicates: 0, errors: 0, warnings: 0 },
    },
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Juntar 0|Add 0/ }),
    ).toBeDisabled();
  },
});

/** While it saves. */
export const Saving = meta.story({
  args: { saving: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /A guardar|Saving/ }),
    ).toBeDisabled();
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Confirming and cancelling send their events, and a column can be changed. */
export const Interacts = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByText(/^(Colunas|Columns)$/));
    await userEvent.selectOptions(
      canvas.getByLabelText(/Coluna de Ano|Year column/),
      "0",
    );
    await expect(args.onColumn).toHaveBeenCalledWith("year", 0);
    await userEvent.click(
      canvas.getByRole("button", { name: /Juntar|Add \d/ }),
    );
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    await userEvent.click(
      canvas.getByRole("button", { name: /Cancelar|Cancel/ }),
    );
    await expect(args.onCancel).toHaveBeenCalledTimes(1);
  },
});
