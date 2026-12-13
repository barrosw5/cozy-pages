import { describe, expect, it } from "vitest";
import { exportCsv } from "./backup";
import type { Book } from "./books";
import {
  booksToImport,
  detectColumns,
  MAX_IMPORT_ROWS,
  planBooks,
  planImport,
  readDate,
  readTable,
  type ImportTable,
} from "./csvImport";

const book = (id: string, extra: Partial<Book> = {}): Book => ({
  id,
  title: `Book ${id}`,
  authors: [],
  status: "owned",
  createdAt: 1,
  updatedAt: 1,
  ...extra,
});

/** Reads a CSV text that must be a usable sheet. */
function table(text: string): ImportTable {
  const read = readTable(text);
  if (!read.ok) throw new Error(read.reason);
  return read.table;
}

const plan = (text: string, existing: Book[] = []) => {
  const t = table(text);
  return planImport(t, t.columns, existing);
};

describe("detectColumns", () => {
  it("knows Portuguese and English headers, with accents and capitals", () => {
    const columns = detectColumns([
      "Título",
      "Autor",
      "Ano de publicação",
      "Páginas",
      "Estado",
      "Avaliação",
      "Género",
      "Sinopse",
      "Notas",
      "Editora",
      "ISBN",
      "Capa",
    ]);
    expect(columns).toMatchObject({
      title: 0,
      authors: 1,
      year: 2,
      pages: 3,
      status: 4,
      rating: 5,
      genres: 6,
      synopsis: 7,
      notes: 8,
      publisher: 9,
      isbn: 10,
      coverUrl: 11,
    });
    expect(detectColumns(["Title", "Author", "Whatever"]).title).toBe(0);
    expect(detectColumns(["Title", "Author", "Whatever"]).isbn).toBeNull();
  });
});

describe("readTable", () => {
  it("needs a header and at least one row", () => {
    expect(readTable("")).toEqual({ ok: false, reason: "empty" });
    expect(readTable("title,author")).toEqual({ ok: false, reason: "empty" });
  });

  it("refuses a sheet that is too long", () => {
    const rows = Array.from({ length: MAX_IMPORT_ROWS + 1 }, () => "x").join(
      "\n",
    );
    expect(readTable(`title\n${rows}`)).toEqual({
      ok: false,
      reason: "tooMany",
    });
  });

  it("reads what Excel in Portuguese writes: semicolons and short rows", () => {
    const t = table("Título;Autor;Ano\nDom Casmurro;Machado de Assis\n");
    expect(t.rows).toEqual([["Dom Casmurro", "Machado de Assis", ""]]);
  });
});

describe("planImport", () => {
  it("turns rows into books and numbers them as the spreadsheet does", () => {
    const result = plan(
      "Título;Autor;Ano;Páginas;Estado;Avaliação;Género;ISBN\n" +
        "Dom Casmurro;Machado de Assis;1899;256;Lido;4,6;Romance;978-0-14-143951-8\n" +
        "Sapiens;Yuval Noah Harari;2011;;Quero ler;;História;\n",
    );
    expect(result.counts).toEqual({
      read: 2,
      ready: 2,
      duplicates: 0,
      errors: 0,
      warnings: 0,
    });
    expect(result.rows.map((r) => r.line)).toEqual([2, 3]);
    expect(result.rows[0]!.input).toMatchObject({
      title: "Dom Casmurro",
      authors: ["Machado de Assis"],
      publishedYear: 1899,
      pageCount: 256,
      status: "read",
      rating: 5,
      genres: ["novel"],
    });
    expect(result.rows[1]!.input).toMatchObject({
      status: "wishlist",
      genres: ["history"],
    });
  });

  it("splits several authors on semicolons and keeps 'Last, First' whole", () => {
    const result = plan('Title,Author\nX,"Eça; Saramago"\nY,"Harari, Yuval"\n');
    expect(result.rows[0]!.input?.authors).toEqual(["Eça", "Saramago"]);
    expect(result.rows[1]!.input?.authors).toEqual(["Harari, Yuval"]);
  });

  it("makes a row with no title an error, and leaves it out", () => {
    const result = plan("Title,Author\n,Nobody\nReal,Someone\n");
    expect(result.counts).toMatchObject({ read: 2, ready: 1, errors: 1 });
    expect(result.rows[0]).toMatchObject({
      line: 2,
      input: null,
      errors: [{ field: "title", code: "missing" }],
    });
  });

  it("skips empty rows without counting them", () => {
    expect(plan("Title,Author\nA,B\n,\n \n").counts.read).toBe(1);
  });

  it("warns about a cell it cannot read and imports the book without it", () => {
    const result = plan(
      "Title,ISBN,Year,Pages,Rating,Status,Genre,Cover\n" +
        // 9.78E+12 is what Excel makes of an ISBN typed in a number cell.
        "A,9.78E+12,abc,-3,9,maybe,Underwater basket weaving,not a url\n",
    );
    const row = result.rows[0]!;
    expect(row.errors).toEqual([]);
    expect(row.input).toMatchObject({ title: "A", status: "owned" });
    expect(row.input?.isbn).toBeUndefined();
    expect(row.warnings.map((w) => `${w.field}:${w.code}`).sort()).toEqual([
      "coverUrl:invalid",
      "genres:unknown",
      "isbn:invalid",
      "pages:invalid",
      "rating:invalid",
      "status:unknown",
      "year:invalid",
    ]);
    expect(result.counts).toMatchObject({ ready: 1, warnings: 1 });
  });

  it("treats a rating of 0 as no rating", () => {
    const row = plan("Title,Rating\nA,0\n").rows[0]!;
    expect(row.input?.rating).toBeUndefined();
    expect(row.warnings).toEqual([]);
  });

  it("keeps the good genres when only some are known", () => {
    const row = plan('Title,Genres\nA,"Fantasy; Gardening"\n').rows[0]!;
    expect(row.input?.genres).toEqual(["fantasy"]);
    expect(row.warnings).toEqual([
      { field: "genres", code: "unknown", value: "Gardening" },
    ]);
  });

  it("drops a value that is too long for the book and warns", () => {
    const row = plan(`Title,Notes\nA,${"x".repeat(6000)}\n`).rows[0]!;
    expect(row.input?.notes).toBeUndefined();
    expect(row.warnings[0]).toMatchObject({ field: "notes", code: "invalid" });
  });

  it("fails a title that is too long, since a book needs one", () => {
    const row = plan(`Title\n${"x".repeat(400)}\n`).rows[0]!;
    expect(row.input).toBeNull();
    expect(row.errors[0]).toMatchObject({ field: "title", code: "invalid" });
  });

  it("marks books she already has, by ISBN in any form or by title and author", () => {
    const existing = [
      book("1", { isbn: "9780141439518", title: "Other" }),
      book("2", { title: "Os Maias", authors: ["Eça de Queirós"] }),
    ];
    const result = plan(
      "Title,Author,ISBN\n" +
        "First,,972-0-20522-X\n" + // not a valid ISBN: no match
        "Second,,0-14-143951-3\n" + // the ISBN-10 form of the ISBN-13 above
        "os maias,eca de queiros,\n" +
        "New,Someone,\n",
      existing,
    );
    expect(result.rows.map((r) => r.duplicate)).toEqual([
      null,
      { kind: "library", title: "Other" },
      { kind: "library", title: "Os Maias" },
      null,
    ]);
    expect(result.counts).toMatchObject({ duplicates: 2, ready: 2 });
  });

  it("marks a row that repeats an earlier row of the same file", () => {
    const result = plan("Title,Author\nA,B\nC,D\na,b\n");
    expect(result.rows[2]!.duplicate).toEqual({ kind: "file", line: 2 });
    expect(result.counts.ready).toBe(2);
  });

  it("reads back what the CSV export writes", () => {
    const original = [
      book("1", {
        title: 'Ensaio, sobre a "Cegueira"',
        authors: ["José Saramago", "Outro"],
        status: "read",
        rating: 5,
        isbn: "9780141439518",
        genres: ["novel"],
        synopsis: "Uma cidade cega.",
        notes: "=not a formula",
        publishedYear: 1995,
        pageCount: 310,
        publisher: "Caminho",
        coverUrl: "https://example.com/c.jpg",
      }),
    ];
    const t = table(exportCsv(original));
    const result = planImport(t, t.columns, []);
    expect(result.counts.warnings).toBe(0);
    const { id, createdAt, updatedAt, ...fields } = original[0]!;
    void [id, createdAt, updatedAt];
    expect(result.rows[0]!.input).toEqual(fields);
  });
});

describe("booksToImport", () => {
  const result = plan("Title\nA\nA\n,\nB\n,x\n");
  it("leaves out errors and duplicates", () => {
    expect(booksToImport(result).map((b) => b.title)).toEqual(["A", "B"]);
  });
  it("adds the duplicates when asked", () => {
    expect(booksToImport(result, true).map((b) => b.title)).toEqual([
      "A",
      "A",
      "B",
    ]);
  });
});

describe("planBooks", () => {
  it("marks the books of a backup that she already has", () => {
    const plan = planBooks(
      [
        { title: "A", authors: ["B"] },
        { title: "New" },
        { title: "a", authors: ["b"] },
      ],
      [book("1", { title: "A", authors: ["B"] })],
    );
    expect(plan.counts).toEqual({
      read: 3,
      ready: 1,
      duplicates: 2,
      errors: 0,
      warnings: 0,
    });
    expect(booksToImport(plan).map((b) => b.title)).toEqual(["New"]);
  });
});

describe("reading columns", () => {
  it("reads series, volume, dates (day first), page and review", () => {
    const row = plan(
      "Título;Série;Volume;Início;Fim;Página atual;Opinião;Notas\n" +
        "Dune Messiah;Dune;2;05/01/2026;10-02-2026;120;Ótimo final;Emprestado\n",
    ).rows[0]!;
    expect(row.warnings).toEqual([]);
    expect(row.input).toMatchObject({
      series: "Dune",
      volume: 2,
      startedAt: "2026-01-05",
      finishedAt: "2026-02-10",
      currentPage: 120,
      review: "Ótimo final",
      notes: "Emprestado",
    });
  });

  it("warns about a date or a volume it cannot read, and still imports the book", () => {
    const row = plan("Title,Started,Volume\nA,31/02/2026,two\n").rows[0]!;
    expect(row.input?.startedAt).toBeUndefined();
    expect(row.warnings.map((w) => w.field).sort()).toEqual([
      "started",
      "volume",
    ]);
  });
});

describe("readDate", () => {
  it("reads the ways a sheet writes a day, and refuses what is not a day", () => {
    expect(readDate("2026-02-10")).toBe("2026-02-10");
    expect(readDate("2026/2/1")).toBe("2026-02-01");
    expect(readDate("1/2/2026")).toBe("2026-02-01");
    expect(readDate("10.02.2026 14:30")).toBe("2026-02-10");
    expect(readDate("2026-02-10T08:00:00Z")).toBe("2026-02-10");
    expect(readDate("29/02/2025")).toBeUndefined();
    expect(readDate("yesterday")).toBeUndefined();
    expect(readDate("")).toBeUndefined();
  });
});

describe("a reading log kept in a spreadsheet", () => {
  // The shape of a real one: a title above the column names, no status column,
  // a month and year for when each book was read, and stars for the rating.
  const sheet = [
    "Livros lidos ,,,,,,,,",
    "Titulo ,Autor,Género,Data (m/a),Idioma,Editora,n.º páginas,Preço ,Avaliação",
    "O Miúdo Advogado,Ana Autora,Policial,2023,Português,Editora A,287,15,★★★★☆",
    'Os Desastres,Bia Autora,Infantojuvenil,julho/2026,Português,Editora B,234,"9,5",★★★★★',
    "Atrás das Redes,Cris Autora,Romance Hot,Set/2026,Português,Editora C,367,19,★☆☆☆☆",
    "Sem Estrelas,Dani Autor,Triler,03/2026,Inglês,?,350,0,☆☆☆☆☆",
    'A Última,Eva Autora,Drama,,Português,Editora D,,"15,97",',
  ].join("\n");

  it("finds the column names on the second row, and numbers the books by the spreadsheet's rows", () => {
    const read = readTable(sheet);
    if (!read.ok) throw new Error(read.reason);
    expect(read.table.headerLine).toBe(2);
    expect(read.table.columns).toMatchObject({
      title: 0,
      authors: 1,
      genres: 2,
      finished: 3,
      publisher: 5,
      pages: 6,
      rating: 8,
    });
    const plan = planImport(read.table, read.table.columns, []);
    expect(plan.rows.map((r) => r.line)).toEqual([3, 4, 5, 6, 7]);
    expect(plan.counts).toMatchObject({ read: 5, ready: 5, errors: 0 });
  });

  it("reads months by name, a year alone, stars and the genres in Portuguese", () => {
    const read = readTable(sheet);
    if (!read.ok) throw new Error(read.reason);
    const inputs = planImport(read.table, read.table.columns, []).rows.map(
      (r) => r.input!,
    );
    expect(inputs.map((b) => b.finishedAt)).toEqual([
      "2023",
      "2026-07",
      "2026-09",
      "2026-03",
      undefined,
    ]);
    expect(inputs.map((b) => b.rating)).toEqual([
      4,
      5,
      1,
      undefined,
      undefined,
    ]);
    expect(inputs.map((b) => b.genres)).toEqual([
      ["mystery"],
      ["youngAdult"],
      ["lovestory"],
      ["thriller"],
      ["drama"],
    ]);
    expect(inputs[0]).toMatchObject({
      title: "O Miúdo Advogado",
      authors: ["Ana Autora"],
      publisher: "Editora A",
      pageCount: 287,
    });
  });

  it("calls the books read when the sheet has the day they were finished and no status column", () => {
    const read = readTable(sheet);
    if (!read.ok) throw new Error(read.reason);
    const inputs = planImport(read.table, read.table.columns, []).rows.map(
      (r) => r.input!,
    );
    expect(inputs.map((b) => b.status)).toEqual([
      "read",
      "read",
      "read",
      "read",
      "owned",
    ]);
  });

  it("still takes the first row as the header when it already is one", () => {
    const read = readTable("Title,Author\nDune,Frank Herbert\n");
    expect(read.ok && read.table.headerLine).toBe(1);
  });

  it("keeps the first row when no row in the first ones looks like a header", () => {
    const read = readTable("a,b\nc,d\ne,f\n");
    expect(read.ok && read.table.headerLine).toBe(1);
  });
});

describe("readDate with a month and a year", () => {
  it("reads months by name, by number and a year alone", () => {
    expect(readDate("julho/2026")).toBe("2026-07");
    expect(readDate("Março 2026")).toBe("2026-03");
    expect(readDate("jan/2025")).toBe("2025-01");
    expect(readDate("Sep 2024")).toBe("2024-09");
    expect(readDate("07/2026")).toBe("2026-07");
    expect(readDate("2023")).toBe("2023");
  });

  it("reads a month written year first, as the app's own export writes it", () => {
    expect(readDate("2024-03")).toBe("2024-03");
    expect(readDate("2024/3")).toBe("2024-03");
    expect(readDate("2024-13")).toBeUndefined();
  });

  it("refuses what is not a month and a year", () => {
    expect(readDate("foo/2026")).toBeUndefined();
    expect(readDate("13/2026")).toBeUndefined();
    expect(readDate("1850")).toBeUndefined();
    expect(readDate("99999")).toBeUndefined();
  });
});
