import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  type Firestore,
} from "firebase/firestore";
import {
  parseBook,
  parseBookPatch,
  toNewStoredBook,
  type Book,
} from "../books";
import type { BookRepository, WriteResult } from "./bookRepository";

/**
 * Builds the book repository on top of Firestore. Books live at
 * `users/{uid}/books/{bookId}`, so the rules only have to look at the path.
 *
 * @param db - The Firestore instance.
 * @param uid - The signed-in person's uid.
 * @param now - The clock, in ms since 1970 (a parameter so tests can fix it).
 * @returns A repository for that person's books.
 */
export function createFirestoreBookRepository(
  db: Firestore,
  uid: string,
  now: () => number = Date.now,
): BookRepository {
  const books = collection(db, "users", uid, "books");

  return {
    subscribe(onBooks, onError) {
      return onSnapshot(
        books,
        // Metadata changes are included so a book leaves "pending" as soon as the server accepts it.
        { includeMetadataChanges: true },
        (snapshot) => {
          const list: Book[] = [];
          const pending = new Set<string>();
          for (const document of snapshot.docs) {
            const book = parseBook(document.id, document.data());
            if (!book) continue;
            list.push(book);
            if (document.metadata.hasPendingWrites) pending.add(book.id);
          }
          onBooks(list, pending);
        },
        (error) => onError(error),
      );
    },

    add(input) {
      const data = toNewStoredBook(input, now());
      const ref = doc(books);
      return { id: ref.id, synced: setDoc(ref, data) };
    },

    update(id, patch) {
      const fields = parseBookPatch(patch);
      const data = Object.fromEntries(
        Object.entries(fields).map(([key, value]) => [
          key,
          value === undefined ? deleteField() : value,
        ]),
      );
      return {
        id,
        synced: updateDoc(doc(books, id), { ...data, updatedAt: now() }),
      };
    },

    remove(id) {
      return { id, synced: deleteDoc(doc(books, id)) } satisfies WriteResult;
    },
  };
}
