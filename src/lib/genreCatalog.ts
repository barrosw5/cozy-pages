import { z } from "zod";
import { BOOK_LIMITS } from "./books";
import { normalizeText } from "./filterBooks";
import {
  GENRES,
  genreIdSchema,
  isCustomGenreId,
  isGenre,
  type Genre,
  type GenreId,
} from "./genres";

/**
 * What she changed in the list of types, kept at `users/{uid}/genres/{id}`. A type of the list
 * (`novel`, `lovestory`…) can get a name of her own or be hidden; a type she made herself (`c-…`)
 * always has its name. The id says which type it is.
 */
export const storedGenreSettingSchema = z.object({
  name: z.string().trim().min(1).max(BOOK_LIMITS.genre).optional(),
  hidden: z.boolean().optional(),
  updatedAt: z.number().int().nonnegative(),
});

/** A type's setting, with the id of the type. */
export type GenreSetting = {
  id: GenreId;
  /** Her name for it (for a type of the list, it replaces the translated name). */
  name?: string;
  /** A type of the list she took off her list. */
  hidden?: boolean;
};

/** The name of a new or renamed type, as she types it. */
export const genreNameSchema = z.string().trim().min(1).max(BOOK_LIMITS.genre);

/**
 * Checks a document from the database.
 *
 * @param id - The document id (the type).
 * @param data - The document data, which is not trusted.
 * @returns The setting, or `null` when the id is not a type, the data is not valid, or a type
 *   she made has no name (so one damaged document never breaks the list).
 */
export function parseGenreSetting(
  id: string,
  data: unknown,
): GenreSetting | null {
  const parsedId = genreIdSchema.safeParse(id);
  const parsed = storedGenreSettingSchema.safeParse(data);
  if (!parsedId.success || !parsed.success) return null;
  if (isCustomGenreId(id) && parsed.data.name === undefined) return null;
  return {
    id: parsedId.data,
    ...(parsed.data.name === undefined ? {} : { name: parsed.data.name }),
    ...(parsed.data.hidden ? { hidden: true } : {}),
  };
}

/** A type as the lists show it. */
export type GenreOption = {
  id: GenreId;
  /** The name to show: hers, or the translated one. */
  name: string;
  /** Whether she made it (it can be deleted for good). */
  custom: boolean;
  /** Whether it is a type of the list with a name of her own (it can go back to its name). */
  renamed: boolean;
  /** Whether it is a type of the list she took off her list. */
  hidden: boolean;
};

/**
 * Her list of types: the types of the list in their order, then the ones she made, by name.
 *
 * @param settings - What she changed (see `GenreSetting`).
 * @param builtinName - The translated name of a type of the list.
 * @param locale - The language, to sort her types by name.
 * @returns Every type, hidden ones too (`choices` gives only the ones to offer).
 */
export function genreCatalog(
  settings: readonly GenreSetting[],
  builtinName: (genre: Genre) => string,
  locale: string,
): GenreOption[] {
  const byId = new Map(settings.map((setting) => [setting.id, setting]));
  const builtins = GENRES.map((genre): GenreOption => {
    const setting = byId.get(genre);
    return {
      id: genre,
      name: setting?.name ?? builtinName(genre),
      custom: false,
      renamed: setting?.name !== undefined,
      hidden: setting?.hidden === true,
    };
  });
  const custom = settings
    .filter((setting) => isCustomGenreId(setting.id) && setting.name)
    .map(
      (setting): GenreOption => ({
        id: setting.id,
        name: setting.name!,
        custom: true,
        renamed: false,
        hidden: false,
      }),
    )
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  return [...builtins, ...custom];
}

/**
 * The types to offer when she chooses a book's type: her list without the hidden ones.
 *
 * @param catalog - Her list (see `genreCatalog`).
 * @returns The types she can choose.
 */
export function genreChoices(catalog: readonly GenreOption[]): GenreOption[] {
  return catalog.filter((option) => !option.hidden);
}

/**
 * Names a type saved on a book.
 *
 * @param catalog - Her list (see `genreCatalog`).
 * @returns A function that gives the name of a saved type: hers or the translated one, the free
 *   text an older book has as it is, or `null` for a type she deleted.
 */
export function genreNamer(
  catalog: readonly GenreOption[],
): (genre: string) => string | null {
  const names = new Map(catalog.map((option) => [option.id, option.name]));
  return (genre) => {
    const name = names.get(genre as GenreId);
    if (name !== undefined) return name;
    if (isCustomGenreId(genre) || isGenre(genre)) return null;
    return genre;
  };
}

/**
 * Whether a name is already used by another type of her list (ignoring case and accents), so
 * the same type is never there twice.
 *
 * @param name - The name she typed.
 * @param catalog - Her list.
 * @param exceptId - The type being renamed (its own name is not taken).
 * @returns `true` when another type shown on her list has that name.
 */
export function isGenreNameTaken(
  name: string,
  catalog: readonly GenreOption[],
  exceptId?: GenreId,
): boolean {
  const wanted = normalizeText(name.trim());
  return catalog.some(
    (option) =>
      option.id !== exceptId &&
      !option.hidden &&
      normalizeText(option.name) === wanted,
  );
}

/**
 * Makes the id of a new type of her own.
 *
 * @param random - A source of random text (a parameter so tests can fix it).
 * @returns For example `c-3f2a9b1c0d4e5f60`.
 */
export function newCustomGenreId(
  random: () => string = () => crypto.randomUUID(),
): string {
  return `c-${random().replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 16)}`;
}

/**
 * Which of her books have each type, to say how many books a change touches and to take a type
 * off them when she removes it.
 *
 * @param books - Her books (never the demo ones).
 * @returns The ids of the books, by type.
 */
export function booksByGenre(
  books: readonly { id: string; genres?: readonly string[] }[],
): Map<string, string[]> {
  const found = new Map<string, string[]>();
  for (const book of books) {
    for (const genre of new Set(book.genres ?? [])) {
      found.set(genre, [...(found.get(genre) ?? []), book.id]);
    }
  }
  return found;
}
