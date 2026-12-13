import type { GenreSetting } from "../genreCatalog";
import type { GenreId } from "../genres";

/**
 * What the app needs from the database for her list of types: the ones she made, and the names
 * and hidden flags she gave the types of the list. Like the other repositories, the screens only
 * know this, so the database behind it can be swapped.
 */
export type GenreRepository = {
  /**
   * Follows her settings in real time (it works from the local cache offline).
   *
   * @returns A function that stops following.
   */
  subscribe(
    onSettings: (settings: GenreSetting[]) => void,
    onError: (error: Error) => void,
  ): () => void;

  /**
   * Makes a type of her own.
   *
   * @param name - Its name.
   * @returns The new type's id, and a promise that settles when the server has accepted it.
   * @throws ZodError if the name is empty or too long.
   */
  create(name: string): { id: GenreId; synced: Promise<void> };

  /**
   * Gives a type a new name (for a type of the list, a name of her own instead of the translated one).
   *
   * @param id - The type.
   * @param name - The new name.
   * @throws ZodError if the name is empty or too long.
   */
  rename(id: GenreId, name: string): Promise<void>;

  /**
   * Gives a type of the list its own translated name back.
   *
   * @param id - The type.
   */
  resetName(id: GenreId): Promise<void>;

  /**
   * Takes a type off her list and off the books that have it, in one go. A type she made is
   * deleted; a type of the list is hidden, so it can come back.
   *
   * @param id - The type.
   * @param bookIds - The books that have it.
   */
  remove(id: GenreId, bookIds: readonly string[]): Promise<void>;

  /**
   * Puts a hidden type of the list back on her list.
   *
   * @param id - The type.
   */
  restore(id: GenreId): Promise<void>;

  /**
   * Writes settings as they are, with their ids (a backup being restored): her types come back
   * with the same ids, so the books that have them keep them.
   *
   * @param settings - The settings to write.
   */
  put(settings: readonly GenreSetting[]): Promise<void>;
};
