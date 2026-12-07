"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useLocale } from "next-intl";
import { getFirebase } from "@/lib/firebase";
import type { Book, BookInput, BookPatch } from "@/lib/books";
import { demoBooksForLocale } from "@/lib/demoBooks";
import {
  editDemoBook,
  getDemoChanges,
  removeDemoBook,
  subscribeDemoChanges,
} from "@/lib/demoStore";
import type { BookRepository } from "@/lib/repo/bookRepository";
import { createFirestoreBookRepository } from "@/lib/repo/firestoreBookRepository";
import { createFirestoreSeriesRepository } from "@/lib/repo/firestoreSeriesRepository";
import { createFirestoreShareRepository } from "@/lib/repo/firestoreShareRepository";
import { positionForShelfMove } from "@/lib/sortBooks";
import {
  planSeriesMigration,
  type Series,
  type SeriesInput,
} from "@/lib/series";
import { reportWriteError } from "@/lib/writeErrors";
import { useAuth } from "./useAuth";
import { useWishlistSync } from "./useWishlistSync";

/** What the library hook gives to the screens. */
export type LibraryBooks = {
  books: Book[];
  /** Whether these are the demo books (shown while the library is empty). */
  demo: boolean;
  /** Whether the first read is still going. */
  loading: boolean;
  /** Whether the library could not be read. */
  failed: boolean;
  /** The books with a change the server has not accepted yet (for example, made offline). */
  pendingIds: ReadonlySet<string>;
  /** Adds a book. Returns its id, or `null` if the input is not valid. */
  add: (input: BookInput) => string | null;
  /** Her series (always empty for the demo). */
  series: Series[];
  /** Makes a series, or updates the one with that name. Returns its id, or `null` if the input is not valid. */
  saveSeries: (input: SeriesInput) => string | null;
  /** Renames a series or changes its total; its books follow. Returns the id it has now, or `null`. */
  editSeries: (id: string, input: SeriesInput) => string | null;
  /** Deletes a series; its books stay, without the series. */
  removeSeries: (id: string) => void;
  /** Adds many books at once. Returns their ids, or `null` if one is not valid (then none is added). */
  addMany: (inputs: readonly BookInput[]) => string[] | null;
  update: (id: string, patch: BookPatch) => void;
  remove: (id: string) => void;
  /** Moves a book to a place (0 is first) in her own order, counting only the books on the shelf (not the wishlist). */
  move: (id: string, toIndex: number) => void;
};

const NONE: ReadonlySet<string> = new Set();

/**
 * The server did not keep a change (the rules refused it, or it failed). The
 * book list goes back to what the server has; this makes sure she is told.
 */
const refused = reportWriteError;

/**
 * The signed-in person's books, followed in real time (they work offline too).
 * While the library is empty it shows a few demo books, so there is something
 * to look at; editing, moving or deleting them only changes what is on screen,
 * and adding a real book replaces them.
 *
 * @returns The books and the ways to change them.
 */
export function useLibraryBooks(): LibraryBooks {
  const { state } = useAuth();
  const locale = useLocale();
  const uid = state.status === "signedIn" ? state.user.uid : null;
  const [mine, setMine] = useState<Book[] | null>(null);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(NONE);
  const [failed, setFailed] = useState(false);
  const [seriesList, setSeriesList] = useState<Series[] | null>(null);
  const { edits: demoEdits, gone: demoGone } = useSyncExternalStore(
    subscribeDemoChanges,
    getDemoChanges,
    getDemoChanges,
  );

  const repository = useMemo<BookRepository | null>(
    () => (uid ? createFirestoreBookRepository(getFirebase().db, uid) : null),
    [uid],
  );

  const shareRepository = useMemo(
    () => (uid ? createFirestoreShareRepository(getFirebase().db, uid) : null),
    [uid],
  );
  const seriesRepository = useMemo(
    () => (uid ? createFirestoreSeriesRepository(getFirebase().db, uid) : null),
    [uid],
  );
  useEffect(() => {
    if (!seriesRepository) return;
    // A series that cannot be read (offline with no copy, rules) is the same as none yet.
    return seriesRepository.subscribe(setSeriesList, () => setSeriesList([]));
  }, [seriesRepository]);
  // Books with a series written as plain text (older ones, imports) are linked to a series, once.
  const migrating = useRef(false);
  useEffect(() => {
    if (
      !seriesRepository ||
      !mine ||
      !seriesList ||
      failed ||
      migrating.current
    )
      return;
    const plan = planSeriesMigration(mine, seriesList);
    if (plan.link.length === 0) return;
    migrating.current = true;
    seriesRepository
      .migrate(plan)
      .catch(refused)
      .finally(() => {
        migrating.current = false;
      });
  }, [seriesRepository, mine, seriesList, failed]);

  // If she shares her wishlist, the public copies follow her books from every page.
  // The demo books are not hers, so they are never shared.
  useWishlistSync(shareRepository, failed ? null : mine);

  useEffect(() => {
    if (!repository) return;
    return repository.subscribe(
      (books, pending) => {
        setFailed(false);
        setMine(books);
        setPendingIds(pending);
      },
      () => setFailed(true),
    );
  }, [repository]);

  const demo = mine !== null && mine.length === 0 && !failed;
  const books = useMemo(
    () =>
      demo
        ? demoBooksForLocale(locale)
            .filter((book) => !demoGone.has(book.id))
            .map((book) => ({ ...book, ...demoEdits[book.id] }))
        : (mine ?? []),
    [demo, demoEdits, demoGone, mine, locale],
  );

  const update = useCallback(
    (id: string, patch: BookPatch) => {
      if (demo) {
        editDemoBook(id, patch);
        return;
      }
      try {
        repository?.update(id, patch).synced.catch(refused);
      } catch {
        // An invalid edit (the forms already check) is ignored.
      }
    },
    [demo, repository],
  );

  const add = useCallback(
    (input: BookInput) => {
      try {
        const added = repository?.add(input);
        added?.synced.catch(refused);
        return added?.id ?? null;
      } catch {
        return null;
      }
    },
    [repository],
  );

  const addMany = useCallback(
    (inputs: readonly BookInput[]) => {
      try {
        const added = repository?.addMany(inputs);
        added?.synced.catch(refused);
        return added?.ids ?? null;
      } catch {
        return null;
      }
    },
    [repository],
  );

  const saveSeries = useCallback(
    (input: SeriesInput) => {
      try {
        const saved = seriesRepository?.save(input);
        saved?.synced.catch(refused);
        return saved?.id ?? null;
      } catch {
        return null;
      }
    },
    [seriesRepository],
  );

  const editSeries = useCallback(
    (id: string, input: SeriesInput) => {
      try {
        const bookIds = (mine ?? [])
          .filter((book) => book.seriesId === id)
          .map((book) => book.id);
        const edited = seriesRepository?.edit(id, input, bookIds);
        edited?.synced.catch(refused);
        return edited?.id ?? null;
      } catch {
        return null;
      }
    },
    [seriesRepository, mine],
  );

  const removeSeries = useCallback(
    (id: string) => {
      const bookIds = (mine ?? [])
        .filter((book) => book.seriesId === id)
        .map((book) => book.id);
      seriesRepository?.remove(id, bookIds).catch(refused);
    },
    [seriesRepository, mine],
  );

  const remove = useCallback(
    (id: string) => {
      if (demo) {
        removeDemoBook(id);
        return;
      }
      repository?.remove(id).synced.catch(refused);
    },
    [demo, repository],
  );

  const move = useCallback(
    (id: string, toIndex: number) => {
      const position = positionForShelfMove(books, id, toIndex);
      if (position !== null) update(id, { position });
    },
    [books, update],
  );

  return {
    books,
    demo,
    loading: mine === null && !failed,
    failed,
    pendingIds,
    add,
    series: demo ? [] : (seriesList ?? []),
    saveSeries,
    editSeries,
    removeSeries,
    addMany,
    update,
    remove,
    move,
  };
}
