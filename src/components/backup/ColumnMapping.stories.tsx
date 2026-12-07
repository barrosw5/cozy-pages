import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { sheetTable } from "../fixtures/backup";
import { ColumnMapping } from "./ColumnMapping";

const meta = preview.meta({
  title: "Backup/ColumnMapping",
  component: ColumnMapping,
  args: {
    headers: sheetTable.headers,
    columns: sheetTable.columns,
    onChange: fn(),
  },
});

/** The columns found from the headers are already chosen. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByLabelText(/Coluna de Título|Title column/),
    ).toHaveDisplayValue("Título");
    await expect(
      canvas.getByLabelText(/Coluna de Editora|Publisher column/),
    ).toHaveDisplayValue(/Nenhuma|None/);
  },
});
