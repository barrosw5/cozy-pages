import { planImport, readTable, type ImportTable } from "@/lib/csvImport";
import { sampleBooks } from "./books";

/** A small sheet with one of each kind of problem. */
const SHEET = `Título;Autor;Ano;Estado;ISBN;Avaliação
Dom Casmurro;Machado de Assis;1899;Lido;;5
Sapiens;Yuval Noah Harari;2011;Quero ler;9.78E+12;
;Sem título;2000;;;
Dom Casmurro;Machado de Assis;1899;;;
O Alquimista;Paulo Coelho;1988;Tenho;;7`;

/** The sheet above, read. */
export const sheetTable: ImportTable = (() => {
  const read = readTable(SHEET);
  if (!read.ok) throw new Error("the fixture sheet is not valid");
  return read.table;
})();

/** What importing the sheet into an empty library would do. */
export const sheetPlan = planImport(sheetTable, sheetTable.columns, []);

/** What importing it into the sample library would do (one of the books is already there). */
export const sheetPlanWithDuplicates = planImport(
  sheetTable,
  sheetTable.columns,
  [
    {
      ...sampleBooks[0]!,
      title: "Sapiens",
      authors: ["Yuval Noah Harari"],
    },
  ],
);
