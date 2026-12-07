/** The characters a spreadsheet may put between cells, in the order they are tried. */
const DELIMITERS = [",", ";", "\t"] as const;

/**
 * Guesses what separates the cells of a CSV. Excel in Portuguese writes `;`
 * (the comma is its decimal mark), most other programs write `,`.
 *
 * @param text - The CSV text.
 * @returns The separator that appears most outside quotes in the first line (a comma if none appears).
 */
export function detectDelimiter(text: string): string {
  let inQuotes = false;
  const counts = new Map<string, number>();
  for (const char of text) {
    if (char === '"') inQuotes = !inQuotes;
    else if (!inQuotes && (char === "\n" || char === "\r")) break;
    else if (!inQuotes && (DELIMITERS as readonly string[]).includes(char)) {
      counts.set(char, (counts.get(char) ?? 0) + 1);
    }
  }
  let best: string = ",";
  let bestCount = 0;
  for (const delimiter of DELIMITERS) {
    const count = counts.get(delimiter) ?? 0;
    if (count > bestCount) {
      best = delimiter;
      bestCount = count;
    }
  }
  return best;
}

/**
 * Reads CSV text into rows of cells. Cells may be quoted (with `""` for a
 * quote) and may hold line breaks; lines end with `\n`, `\r\n` or `\r`.
 *
 * @param text - The CSV text. A byte order mark at the start is ignored.
 * @param delimiter - What separates the cells; guessed from the first line when left out.
 * @returns The rows, each a list of cells. Lines with nothing at all are left out.
 */
export function parseCsv(text: string, delimiter?: string): string[][] {
  const source = text.replace(/^﻿/, "");
  const separator = delimiter ?? detectDelimiter(source);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  const endCell = () => {
    row.push(cell);
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (row.some((value) => value !== "")) rows.push(row);
    row = [];
  };

  for (let i = 0; i < source.length; i++) {
    const char = source[i]!;
    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"' && cell === "") {
      inQuotes = true;
    } else if (char === separator) {
      endCell();
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++;
      endRow();
    } else {
      cell += char;
    }
  }
  if (cell !== "" || row.length > 0) endRow();
  return rows;
}

/**
 * Makes a cell safe to open in a spreadsheet: one that starts with `=`, `+`,
 * `-` or `@` would be run as a formula, so it gets a leading apostrophe
 * (which Excel and Sheets hide). Plain numbers such as `-3` are left alone.
 *
 * @param value - The text of the cell.
 * @returns The text to write.
 */
function defuseFormula(value: string): string {
  return /^[=+\-@\t\r]/.test(value) && !/^[+-]?\d+([.,]\d+)?$/.test(value)
    ? `'${value}`
    : value;
}

/**
 * Writes rows as CSV, with commas between cells and quotes only where needed.
 *
 * @param rows - The rows, each a list of cell texts.
 * @returns The CSV text, lines ending in `\r\n` (what spreadsheets expect).
 */
export function toCsv(rows: readonly (readonly string[])[]): string {
  return rows
    .map((row) =>
      row
        .map((value) => {
          const safe = defuseFormula(value);
          return /[",\r\n]/.test(safe)
            ? `"${safe.replaceAll('"', '""')}"`
            : safe;
        })
        .join(","),
    )
    .join("\r\n");
}

/**
 * Turns the bytes of a file into text. Files are read as UTF-8; a file that
 * is not valid UTF-8 (Excel in Portuguese saves "CSV" in Windows-1252) is read
 * as Windows-1252 so the accents survive.
 *
 * @param bytes - The content of the file.
 * @returns The text.
 */
export function decodeText(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}
