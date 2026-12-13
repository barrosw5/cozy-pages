import { z } from "zod";
import { normalizeText } from "./filterBooks";

/**
 * The genres a book can have: a fixed list, chosen from a dropdown, so the
 * same genre is never written two ways ("Romance" and "romance"). The names in
 * each language are in the messages (`Genres.<key>`).
 */
export const GENRES = [
  "novel",
  "lovestory",
  "fiction",
  "classic",
  "fantasy",
  "scifi",
  "dystopia",
  "mystery",
  "thriller",
  "horror",
  "adventure",
  "historicalFiction",
  "youngAdult",
  "children",
  "comics",
  "shortStories",
  "poetry",
  "drama",
  "humor",
  "essay",
  "biography",
  "memoir",
  "history",
  "science",
  "philosophy",
  "psychology",
  "selfHelp",
  "business",
  "religion",
  "art",
  "travel",
  "cooking",
] as const;
export const genreSchema = z.enum(GENRES);
export type Genre = z.infer<typeof genreSchema>;

/**
 * A type she made herself: `c-` and a random id (see `genreCatalog.ts`). Its name is hers, kept
 * with her settings, so it is the same in both languages.
 */
export const customGenreIdSchema = z.string().regex(/^c-[a-z0-9]{8,32}$/);

/** A type a book can have: one of the list, or one she made. */
export const genreIdSchema = z.union([genreSchema, customGenreIdSchema]);
export type GenreId = z.infer<typeof genreIdSchema>;

/**
 * Whether a saved genre is one she made herself.
 *
 * @param value - A saved genre.
 * @returns `true` for an id like `c-1a2b3c4d`.
 */
export function isCustomGenreId(value: string): boolean {
  return customGenreIdSchema.safeParse(value).success;
}

/**
 * Whether a saved genre is one of the list. Books saved before the list existed
 * may hold free text, which is still shown as it is.
 */
export function isGenre(value: string): value is Genre {
  return genreSchema.safeParse(value).success;
}

/** Words that tell a genre, in English and Portuguese, in the order they are tried (specific before general). */
const KEYWORDS: [Genre, RegExp][] = [
  // Only explicit or "hot" romance is "lovestory" (shown as "Romance hot"); any other romance is the plain one.
  [
    "lovestory",
    /romance hot|hot|erotic|erotico|spicy|steamy|picante|dark romance/,
  ],
  [
    "historicalFiction",
    /historical fiction|romance historico|ficcao historica/,
  ],
  ["dystopia", /dystopi|distopi/],
  ["scifi", /science fiction|sci-?fi|ficcao cientifica/],
  ["classic", /classic|classico/],
  ["novel", /romance|love|romantic|romantico|amoroso/],
  ["fantasy", /fantasy|fantasia/],
  ["thriller", /thriller|triler|suspense/],
  ["mystery", /mystery|detective|crime|policial|misterio/],
  ["horror", /horror|terror/],
  ["adventure", /adventure|aventura/],
  ["youngAdult", /young adult|\bjuvenil\b|infantojuvenil/],
  ["children", /juvenile|children|infantil|crianca/],
  ["comics", /comic|graphic novel|banda desenhada|manga/],
  ["shortStories", /short stories|\bcontos?\b/],
  ["poetry", /poetry|poems?|poesia/],
  ["drama", /\bdrama\b|\bplays?\b|teatro/],
  ["humor", /humou?r|comedy/],
  ["essay", /essay|ensaio/],
  ["memoir", /memoir|memoria/],
  ["biography", /biograph|biografia/],
  ["history", /\bhistory\b|\bhistoria\b/],
  ["philosophy", /philosoph|filosofia/],
  ["psychology", /psycholog|psicolog/],
  ["selfHelp", /self-?help|autoajuda|desenvolvimento pessoal/],
  ["business", /business|economics|economia|gestao|negocios/],
  ["religion", /religio|spiritual|espiritual/],
  ["science", /\bscience\b|ciencia|mathematics|physics|nature/],
  ["art", /\barts?\b|photography|design|\barte\b|fotografia/],
  ["travel", /travel|viagens?/],
  ["cooking", /cook|culinar|receitas|\bfood\b/],
  ["fiction", /\bfiction\b|ficcao/],
];

/**
 * Finds the genre of the list that a piece of text means (a category from Google
 * Books, or free text saved before the list existed).
 *
 * @param text - For example `"Fiction / Romance / General"` or `"Clássico"`.
 * @returns The genre, or `null` if the text matches none of them. A type she made herself
 *   (`c-…`) stays as it is.
 */
export function genreFor(text: string): GenreId | null {
  if (isGenre(text) || isCustomGenreId(text)) return text;
  const normalized = normalizeText(text);
  return KEYWORDS.find(([, pattern]) => pattern.test(normalized))?.[0] ?? null;
}

/**
 * The genres of the list for a set of texts, each once, at most `max`.
 *
 * @param texts - For example the categories a provider gives.
 * @param max - How many genres at most (3 by default, so a lookup does not tag a book with everything).
 * @returns The genres found, in the order of the texts.
 */
export function genresFor(texts: readonly string[], max = 3): GenreId[] {
  const found: GenreId[] = [];
  for (const text of texts) {
    const genre = genreFor(text);
    if (genre && !found.includes(genre)) found.push(genre);
  }
  return found.slice(0, max);
}

/**
 * Turns saved or imported genre texts into genres of the list. A text that is a
 * genre stays; free text (older books, a spreadsheet) becomes the genre it means,
 * and what means none is left out.
 *
 * @param texts - Genre texts of any kind.
 * @param max - How many at most (10, the most a book can have).
 * @returns The genres of the list and the ones she made, each once.
 */
export function cleanGenres(texts: readonly string[], max = 10): GenreId[] {
  return genresFor(texts, max);
}
