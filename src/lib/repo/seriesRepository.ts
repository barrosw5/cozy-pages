import type { Series, SeriesInput, SeriesMigration } from "../series";

/**
 * What the app needs from the database for her series. Like the other
 * repositories, the screens only know this, so the database behind it can be swapped.
 */
export type SeriesRepository = {
  /**
   * Follows her series in real time (it works from the local cache offline).
   *
   * @returns A function that stops following.
   */
  subscribe(
    onSeries: (series: Series[]) => void,
    onError: (error: Error) => void,
  ): () => void;

  /**
   * Makes a series, or updates it if one with that name already exists (the id comes from the
   * name, so the same name is the same series).
   *
   * @returns The series id and a promise that settles when the server has accepted it.
   * @throws ZodError if the input is not valid (no name, a total of 0).
   */
  save(input: SeriesInput): { id: string; synced: Promise<void> };

  /**
   * Gives a series a new name and/or total. Because the id comes from the name, a new name is a
   * new series: the books of the old one move to it, in one batch.
   *
   * @param id - The series now.
   * @param input - The new name and total (`totalVolumes: undefined` removes the total).
   * @param bookIds - The books that belong to it.
   * @returns The id the series has now.
   */
  edit(
    id: string,
    input: SeriesInput,
    bookIds: readonly string[],
  ): { id: string; synced: Promise<void> };

  /**
   * Deletes a series. Its books stay, with their volume number, and just leave the series.
   *
   * @param id - The series.
   * @param bookIds - The books that belong to it.
   */
  remove(id: string, bookIds: readonly string[]): Promise<void>;

  /**
   * Links the books that only have a series name to a series (see `planSeriesMigration`).
   *
   * @param plan - The series to create and the books to link.
   */
  migrate(plan: SeriesMigration): Promise<void>;
};
