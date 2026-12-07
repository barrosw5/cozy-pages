import type { Book, BookInput, BookPatch } from "../books";

/**
 * What a write gives back. Writes are saved on the device at once and sent to
 * the server when there is a connection, so the caller must not wait for them.
 */
export type WriteResult = {
  /** The id of the book that was written. */
  id: string;
  /**
   * Settles when the server has accepted the write. It stays pending while the
   * device is offline, and rejects if the server refuses (for example, by the rules).
   */
  synced: Promise<void>;
};

/** What a batch write gives back. */
export type BatchWriteResult = {
  /** The ids of the books that were written, in the order they were given. */
  ids: string[];
  /**
   * Settles when the server has accepted every book. It stays pending while the
   * device is offline, and rejects if the server refuses any of them (some of the
   * books may already be saved: a big batch is sent in several parts).
   */
  synced: Promise<void>;
};

/**
 * Everything the app needs from the database, for one person's books. The UI
 * and the rules of the app only know this interface, so the database behind
 * it can be swapped.
 */
export type BookRepository = {
  /**
   * Follows the whole library in real time. It calls `onBooks` with the
   * current list at once (from the local cache if offline) and after every change.
   * Documents that are not valid books are left out of the list.
   * `pendingIds` holds the books with a change the server has not accepted yet
   * (made offline, for example), so the app can mark them.
   *
   * @returns A function that stops following.
   */
  subscribe(
    onBooks: (books: Book[], pendingIds: ReadonlySet<string>) => void,
    onError: (error: Error) => void,
  ): () => void;

  /**
   * Adds a book.
   *
   * @throws ZodError if the input is not valid (for example, no title).
   */
  add(input: BookInput): WriteResult;

  /**
   * Adds many books at once (an import or a restore). Each one is checked first:
   * if any is not valid, nothing is written.
   *
   * @throws ZodError if any input is not valid (for example, no title).
   */
  addMany(inputs: readonly BookInput[]): BatchWriteResult;

  /**
   * Changes some fields of a book. A field set to `undefined` is removed.
   *
   * @throws ZodError if a field is not valid.
   */
  update(id: string, patch: BookPatch): WriteResult;

  /** Deletes a book. */
  remove(id: string): WriteResult;
};
