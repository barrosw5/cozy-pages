import { describe, expect, it } from "vitest";
import { sampleBooks } from "../components/fixtures/books";
import { fitTitle } from "./titleFit";

// A stand-in for measuring text: every letter is 0.55 of the font size wide.
const measure = (text: string, size: number) => text.length * size * 0.55;

const options = { length: 100, thickness: 12, maxSize: 9, measure };

describe("fitTitle", () => {
  it("keeps a short title on one line at the biggest size", () => {
    expect(fitTitle("Ulysses", options)).toEqual({
      lines: ["Ulysses"],
      size: expect.closeTo(9),
    });
  });

  it("shrinks a long title until it fits along the spine", () => {
    const layout = fitTitle("A".repeat(100), options);
    const width = Math.max(...layout.lines.map((l) => measure(l, layout.size)));
    expect(width).toBeLessThanOrEqual(100 + 1e-6);
  });

  it("uses two lines when that lets the letters be bigger and there is room across", () => {
    const wide = { ...options, thickness: 40 };
    const layout = fitTitle("O Ano da Morte de Ricardo Reis Muito Longo", wide);
    expect(layout.lines).toHaveLength(2);
    expect(layout.lines.join(" ")).toBe(
      "O Ano da Morte de Ricardo Reis Muito Longo",
    );
  });

  it("never cuts a title: every fixture title fits entirely, on a thin spine too", () => {
    for (const book of sampleBooks) {
      const layout = fitTitle(book.title, { ...options, thickness: 8 });
      expect(layout.lines.join(" ")).toBe(book.title);
      const width = Math.max(
        ...layout.lines.map((l) => measure(l, layout.size)),
      );
      expect(width).toBeLessThanOrEqual(100 + 1e-6);
      expect(layout.size).toBeGreaterThan(0);
    }
  });

  it("copes with empty text and one-word titles", () => {
    expect(fitTitle("", options).lines).toEqual([""]);
    expect(fitTitle("Mensagem", options).lines).toEqual(["Mensagem"]);
  });
});
