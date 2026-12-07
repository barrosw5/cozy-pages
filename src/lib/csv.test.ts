import { describe, expect, it } from "vitest";
import { decodeText, detectDelimiter, parseCsv, toCsv } from "./csv";

describe("detectDelimiter", () => {
  it("tells commas, semicolons and tabs apart", () => {
    expect(detectDelimiter("a,b,c\n1,2,3")).toBe(",");
    expect(detectDelimiter("a;b;c\n1;2;3")).toBe(";");
    expect(detectDelimiter("a\tb\tc")).toBe("\t");
  });

  it("ignores separators inside quotes and falls back to a comma", () => {
    expect(detectDelimiter('"a,b,c";d')).toBe(";");
    expect(detectDelimiter("title")).toBe(",");
  });
});

describe("parseCsv", () => {
  it("reads rows and cells", () => {
    expect(parseCsv("a,b\n1,2\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("reads quotes, doubled quotes, commas and line breaks inside cells", () => {
    expect(parseCsv('t,n\n"Hello, ""world""","a\nb"\n')).toEqual([
      ["t", "n"],
      ['Hello, "world"', "a\nb"],
    ]);
  });

  it("handles CRLF, a lone CR, a byte order mark and a missing last newline", () => {
    expect(parseCsv("﻿a;b\r\n1;2\r3;4")).toEqual([
      ["a", "b"],
      ["1", "2"],
      ["3", "4"],
    ]);
  });

  it("keeps empty cells and skips lines with nothing", () => {
    expect(parseCsv("a,b,c\n\n,,\n1,,3")).toEqual([
      ["a", "b", "c"],
      ["1", "", "3"],
    ]);
  });
});

describe("toCsv", () => {
  it("quotes only the cells that need it", () => {
    expect(toCsv([["a", "b,c", 'd"e', "f\ng"]])).toBe('a,"b,c","d""e","f\ng"');
  });

  it("defuses cells a spreadsheet would run as formulas", () => {
    expect(toCsv([["=1+1", "@x", "-3", "+hello"]])).toBe(
      "'=1+1,'@x,-3,'+hello",
    );
  });

  it("reads back what it wrote", () => {
    const rows = [
      ["title", "notes"],
      ['Ensaio, sobre a "Cegueira"', "line 1\nline 2"],
    ];
    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });
});

describe("decodeText", () => {
  it("reads UTF-8", () => {
    expect(decodeText(new TextEncoder().encode("Eça").buffer)).toBe("Eça");
  });

  it("falls back to Windows-1252 for a file Excel saved with accents", () => {
    // "Eça" in Windows-1252: E, ç (0xE7), a.
    expect(decodeText(new Uint8Array([0x45, 0xe7, 0x61]).buffer)).toBe("Eça");
  });
});
