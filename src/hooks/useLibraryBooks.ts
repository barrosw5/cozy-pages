"use client";

import {
  useCallback,
  useEffect,
  useMemo,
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
import { createFirestoreShareRepository } from "@/lib/repo/firestoreShareRepository";
import { positionForShelfMove } from "@/lib/sortBooks";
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
    addMany,
    update,
    remove,
    move,
  };
}
