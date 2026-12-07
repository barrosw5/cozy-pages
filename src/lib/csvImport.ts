import {
  bookInputSchema,
  dateSchema,
  bookStatusSchema,
  type Book,
  type BookInput,
  type BookStatus,
} from "./books";
import { yearFrom } from "./bookLookup";
import { parseCsv } from "./csv";
import { findDuplicate } from "./duplicates";
import { normalizeText } from "./filterBooks";
import { genreFor, genresFor } from "./genres";
import { toIsbn13 } from "./isbn";

/** The most rows one import reads, so a wrong file (a huge export) never freezes the page. */
export const MAX_IMPORT_ROWS = 5000;

/** What a column of her sheet can hold. */
export const IMPORT_FIELDS = [
  "title",
  "authors",
  "isbn",
  "publisher",
  "year",
  "pages",
  "status",
  "rating",
  "genres",
  "synopsis",
  "notes",
  "coverUrl",
  "series",
  "volume",
  "started",
  "finished",
  "currentPage",
  "review",
] as const;
export type ImportField = (typeof IMPORT_FIELDS)[number];

/** Which column of the sheet holds each field (`null`: there is none). */
export type ImportColumns = Record<ImportField, number | null>;

/** The headers a column may have, in English and Portuguese (written the way `headerKey` writes them). */
const HEADERS: Record<ImportField, string[]> = {
  title: [
    "title",
    "titulo",
    "nome",
    "livro",
    "book",
    "name",
    "book title",
    "nome do livro",
    "titulo do livro",
  ],
  authors: [
    "authors",
    "author",
    "autor",
    "autores",
    "autora",
    "escritor",
    "writer",
  ],
  isbn: ["isbn", "isbn13", "isbn 13", "isbn10", "isbn 10"],
  publisher: ["publisher", "editora", "editor", "editorial"],
  year: [
    "year",
    "ano",
    "published",
    "publicado",
    "publication year",
    "published year",
    "publishedyear",
    "ano de publicacao",
    "ano de edicao",
    "ano publicacao",
  ],
  pages: [
    "pages",
    "paginas",
    "pagecount",
    "page count",
    "n paginas",
    "num paginas",
    "numero de paginas",
    "n de paginas",
  ],
  status: ["status", "estado", "situacao", "state", "shelf", "prateleira"],
  rating: [
    "rating",
    "avaliacao",
    "nota",
    "classificacao",
    "stars",
    "estrelas",
    "score",
    "pontuacao",
  ],
  genres: [
    "genres",
    "genre",
    "genero",
    "generos",
    "categoria",
    "categorias",
    "category",
    "categories",
  ],
  synopsis: [
    "synopsis",
    "sinopse",
    "description",
    "descricao",
    "resumo",
    "summary",
  ],
  notes: ["notes", "notas", "comments", "comentarios", "observacoes", "obs"],
  coverUrl: [
    "coverurl",
    "cover url",
    "cover",
    "capa",
    "imagem",
    "image",
    "url da capa",
    "link da capa",
  ],
  series: ["series", "serie", "saga", "colecao", "collection"],
  volume: ["volume", "vol", "numero", "number", "tomo", "book number"],
  started: [
    "started",
    "start",
    "inicio",
    "data de inicio",
    "comecei",
    "started reading",
    "date started",
    "iniciado",
  ],
  finished: [
    "finished",
    "finish",
    "fim",
    "data de fim",
    "terminei",
    "data de leitura",
    "date read",
    "date finished",
    "lido em",
    "read on",
    "terminado em",
  ],
  currentPage: ["current page", "currentpage", "pagina atual", "on page"],
  review: [
    "review",
    "critica",
    "opiniao",
    "resenha",
    "my review",
    "a minha opiniao",
  ],
};

/** Words that tell a status, in English and Portuguese. */
const STATUS_WORDS: Record<BookStatus, string[]> = {
  wishlist: [
    "wishlist",
    "wish list",
    "lista de desejos",
    "desejo",
    "desejos",
    "quero ler",
    "want to read",
    "to read",
    "por ler",
    "a comprar",
    "to buy",
    "queria",
  ],
  owned: [
    "owned",
    "own",
    "tenho",
    "have",
    "comprado",
    "na estante",
    "in library",
    "biblioteca",
  ],
  reading: [
    "reading",
    "a ler",
    "lendo",
    "em leitura",
    "currently reading",
    "em curso",
  ],
  read: [
    "read",
    "lido",
    "lida",
    "ja li",
    "terminado",
    "finished",
    "done",
    "concluido",
  ],
};

/** Writes a header so two spellings compare equal: no accents or capitals, words apart by one space. */
function headerKey(header: string): string {
  return normalizeText(header)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Finds which column holds each field, from the headers of the sheet.
 *
 * @param headers - The first row of the sheet.
 * @returns The column of each field, or `null` for a field with no column.
 *   A column is given to one field only.
 */
export function detectColumns(headers: readonly string[]): ImportColumns {
  const keys = headers.map(headerKey);
  const taken = new Set<number>();
  const columns = {} as ImportColumns;
  for (const field of IMPORT_FIELDS) {
    const index = keys.findIndex(
      (key, i) => !taken.has(i) && HEADERS[field].includes(key),
    );
    columns[field] = index === -1 ? null : index;
    if (index !== -1) taken.add(index);
  }
  return columns;
}

/** A sheet read from a file, before it is turned into books. */
export type ImportTable = {
  /** The first row. */
  headers: string[];
  /** The other rows, each as long as the headers. */
  rows: string[][];
  /** The columns found from the headers (she can change them). */
  columns: ImportColumns;
};

/** What reading a sheet gives. */
export type ImportTableRead =
  { ok: true; table: ImportTable } | { ok: false; reason: "empty" | "tooMany" };

/**
 * Reads the text of a CSV file as a sheet: the first row is the header.
 *
 * @param text - The text of the file.
 * @returns The sheet, or why it cannot be used (no rows, or more than `MAX_IMPORT_ROWS`).
 */
export function readTable(text: string): ImportTableRead {
  const [headers, ...rows] = parseCsv(text);
  if (!headers || rows.length === 0) return { ok: false, reason: "empty" };
  if (rows.length > MAX_IMPORT_ROWS) return { ok: false, reason: "tooMany" };
  const width = Math.max(headers.length, ...rows.map((row) => row.length));
  const pad = (row: string[]) => [
    ...row,
    ...Array<string>(width - row.length).fill(""),
  ];
  return {
    ok: true,
    table: {
      headers: pad(headers),
      rows: rows.map(pad),
      columns: detectColumns(headers),
    },
  };
}

/** What is wrong with a cell. */
export type ImportIssue = {
  field: ImportField;
  /** `missing`: a required cell is empty. `invalid`: the cell cannot be read as that field. `unknown`: part of it means nothing here (a status or a genre that is not on the list). */
  code: "missing" | "invalid" | "unknown";
  /** What the cell said (shortened). */
  value: string;
};

/** One row of the sheet, read as a book. */
export type PlannedRow = {
  /** The row as the spreadsheet numbers it (the header is row 1). */
  line: number;
  /** The book to add, or `null` when the row has an error. */
  input: BookInput | null;
  /** Problems that stop the row from being imported. */
  errors: ImportIssue[];
  /** Problems with one cell: the cell is left out and the book is still imported. */
  warnings: ImportIssue[];
  /** The book she already has, or the earlier row of the file, that this row repeats. */
  duplicate:
    { kind: "library"; title: string } | { kind: "file"; line: number } | null;
};

/** What a sheet holds, counted. */
export type ImportCounts = {
  /** Rows with something in them. */
  read: number;
  /** Rows that can be imported (no error, not a duplicate). */
  ready: number;
  duplicates: number;
  errors: number;
  /** Rows that import, but with a cell left out. */
  warnings: number;
};

export type ImportPlan = { rows: PlannedRow[]; counts: ImportCounts };

const shorten = (value: string) =>
  value.length > 40 ? `${value.slice(0, 40)}…` : value;

/** The text of a cell, without the apostrophe an export puts before a formula-like text. */
function cellText(value: string | undefined): string {
  return (value ?? "").trim().replace(/^'(?=[=+\-@])/, "");
}

/**
 * Reads a date as a sheet writes it: `2026-02-10`, `10/02/2026`, `10-02-2026` or `10.02.2026`
 * (day first, as in Portugal), or a date with a time after it.
 *
 * @param text - The cell.
 * @returns `YYYY-MM-DD`, or `undefined` when it is not a real date.
 */
export function readDate(text: string): string | undefined {
  const match =
    /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\D.*)?$/.exec(text) ??
    /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:\D.*)?$/.exec(text);
  if (!match) return undefined;
  const [a, b, c] = [match[1]!, match[2]!, match[3]!];
  const iso =
    a.length === 4
      ? `${a}-${b.padStart(2, "0")}-${c.padStart(2, "0")}`
      : `${c}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`;
  return dateSchema.safeParse(iso).success ? iso : undefined;
}

/** Reads a status word ("Lido", "to read"), or `undefined` when it is none of them. */
function readStatus(text: string): BookStatus | undefined {
  const key = headerKey(text);
  return bookStatusSchema.options.find((status) =>
    STATUS_WORDS[status].includes(key),
  );
}

/**
 * Checks whether a book repeats one she has, or an earlier one of the batch.
 *
 * @param input - The book.
 * @param line - Its row number, to name it in later rows' duplicates.
 * @param existing - The books she has.
 * @param seen - The earlier books of the batch; the book is added to it when it is new.
 * @returns What it repeats, or `null` if it is new.
 */
function markDuplicate(
  input: BookInput,
  line: number,
  existing: readonly Book[],
  seen: Book[],
): PlannedRow["duplicate"] {
  const candidate = {
    isbn: input.isbn,
    title: input.title,
    authors: input.authors,
    volume: input.volume,
  };
  const inLibrary = findDuplicate(existing, candidate);
  if (inLibrary) return { kind: "library", title: inLibrary.title };
  const inFile = findDuplicate(seen, candidate);
  if (inFile) return { kind: "file", line: Number(inFile.id) };
  seen.push({
    ...input,
    authors: input.authors ?? [],
    status: input.status ?? "owned",
    id: String(line),
    createdAt: 0,
    updatedAt: 0,
  });
  return null;
}

/** Counts the rows of a plan. */
function countRows(rows: PlannedRow[]): ImportCounts {
  return {
    read: rows.length,
    ready: rows.filter((r) => r.input && !r.duplicate).length,
    duplicates: rows.filter((r) => r.duplicate).length,
    errors: rows.filter((r) => r.errors.length > 0).length,
    warnings: rows.filter((r) => r.warnings.length > 0).length,
  };
}

/**
 * Plans the restore of a backup: the same duplicate check as a sheet, with no
 * cells to read (the books are already valid).
 *
 * @param books - The books of the backup.
 * @param existing - The books she has.
 * @returns A plan with one row for each book (the row is its place in the file, from 1).
 */
export function planBooks(
  books: readonly BookInput[],
  existing: readonly Book[],
): ImportPlan {
  const seen: Book[] = [];
  const rows = books.map((input, index): PlannedRow => ({
    line: index + 1,
    input,
    errors: [],
    warnings: [],
    duplicate: markDuplicate(input, index + 1, existing, seen),
  }));
  return { rows, counts: countRows(rows) };
}

/**
 * Works out the books in a sheet, so she can see what will happen before
 * anything is saved. Only the title is required: a cell that cannot be read
 * (a bad ISBN, a rating of 9) is left out with a warning, and a row with no
 * title is an error. Rows that repeat a book she has, or an earlier row, are
 * marked as duplicates.
 *
 * @param table - The sheet.
 * @param columns - Which column holds each field (start from `table.columns`).
 * @param existing - The books she already has.
 * @returns One planned row for each row with something in it, and the counts.
 */
export function planImport(
  table: Pick<ImportTable, "rows">,
  columns: ImportColumns,
  existing: readonly Book[],
): ImportPlan {
  const seen: Book[] = [];
  const rows: PlannedRow[] = [];

  table.rows.forEach((cells, index) => {
    const cell = (field: ImportField): string => {
      const column = columns[field];
      return column === null ? "" : cellText(cells[column]);
    };
    if (cells.every((value) => value.trim() === "")) return;
    const line = index + 2;
    const warnings: ImportIssue[] = [];
    const errors: ImportIssue[] = [];
    const warn = (
      field: ImportField,
      code: ImportIssue["code"],
      value: string,
    ) => warnings.push({ field, code, value: shorten(value) });

    const raw: Record<string, unknown> = {};
    const title = cell("title");
    if (title === "") {
      errors.push({ field: "title", code: "missing", value: "" });
    } else {
      raw.title = title;
    }

    const authors = cell("authors");
    raw.authors = authors
      .split(/\s*(?:;|\||\n|\s&\s|\s\/\s)\s*/)
      .map((name) => name.trim())
      .filter(Boolean);

    const status = cell("status");
    if (status !== "") {
      const known = readStatus(status);
      if (known) raw.status = known;
      else warn("status", "unknown", status);
    }

    const isbn = cell("isbn");
    if (isbn !== "") {
      const valid = toIsbn13(isbn);
      if (valid) raw.isbn = valid;
      else warn("isbn", "invalid", isbn);
    }

    const year = cell("year");
    if (year !== "") {
      const value = yearFrom(year);
      if (value) raw.publishedYear = value;
      else warn("year", "invalid", year);
    }

    const pages = cell("pages");
    if (pages !== "") {
      if (/^\d{1,6}$/.test(pages) && Number(pages) > 0) {
        raw.pageCount = Number(pages);
      } else {
        warn("pages", "invalid", pages);
      }
    }

    const rating = cell("rating");
    if (rating !== "") {
      const value = Math.round(parseFloat(rating.replace(",", ".")));
      if (Number.isNaN(value) || value < 0 || value > 5) {
        warn("rating", "invalid", rating);
      } else if (value > 0) {
        raw.rating = value;
      }
    }

    const genres = cell("genres");
    if (genres !== "") {
      const parts = genres.split(/\s*[;|,/]\s*/).filter(Boolean);
      const found = genresFor(parts, 10);
      if (found.length > 0) raw.genres = found;
      const unknown = parts.filter((part) => genreFor(part) === null);
      if (unknown.length > 0) warn("genres", "unknown", unknown.join(", "));
    }

    for (const [field, key] of [
      ["started", "startedAt"],
      ["finished", "finishedAt"],
    ] as const) {
      const text = cell(field);
      if (text === "") continue;
      const date = readDate(text);
      if (date) raw[key] = date;
      else warn(field, "invalid", text);
    }
    for (const [field, key] of [
      ["volume", "volume"],
      ["currentPage", "currentPage"],
    ] as const) {
      const text = cell(field);
      if (text === "") continue;
      if (/^\d{1,6}$/.test(text) && Number(text) > 0) raw[key] = Number(text);
      else warn(field, "invalid", text);
    }

    for (const [field, key] of [
      ["publisher", "publisher"],
      ["series", "series"],
      ["review", "review"],
      ["synopsis", "synopsis"],
      ["notes", "notes"],
      ["coverUrl", "coverUrl"],
    ] as const) {
      const value = cell(field);
      if (value !== "") raw[key] = value;
    }

    // The same rules as a book she types: what fails is left out (the title is the only thing that cannot be).
    const fieldOf: Record<string, ImportField> = {
      title: "title",
      authors: "authors",
      isbn: "isbn",
      publisher: "publisher",
      publishedYear: "year",
      pageCount: "pages",
      status: "status",
      rating: "rating",
      genres: "genres",
      synopsis: "synopsis",
      notes: "notes",
      coverUrl: "coverUrl",
      series: "series",
      volume: "volume",
      startedAt: "started",
      finishedAt: "finished",
      currentPage: "currentPage",
      review: "review",
    };
    let input: BookInput | null = null;
    while (errors.length === 0 && input === null) {
      const parsed = bookInputSchema.safeParse(raw);
      if (parsed.success) {
        input = parsed.data;
        break;
      }
      const key = String(parsed.error.issues[0]?.path[0] ?? "");
      const field = fieldOf[key];
      if (key === "title" || !field || !(key in raw)) {
        errors.push({ field: "title", code: "invalid", value: shorten(title) });
      } else {
        warn(field, "invalid", cell(field));
        delete raw[key];
      }
    }

    const duplicate = input ? markDuplicate(input, line, existing, seen) : null;

    rows.push({
      line,
      input: errors.length === 0 ? input : null,
      errors,
      warnings,
      duplicate,
    });
  });

  return { rows, counts: countRows(rows) };
}

/**
 * The books of a plan that should be saved.
 *
 * @param plan - What `planImport` worked out.
 * @param includeDuplicates - Whether the rows that repeat a book are added too (not by default).
 * @returns The books, in the order of the sheet.
 */
export function booksToImport(
  plan: ImportPlan,
  includeDuplicates = false,
): BookInput[] {
  return plan.rows.flatMap((row) =>
    row.input && (includeDuplicates || !row.duplicate) ? [row.input] : [],
  );
}
