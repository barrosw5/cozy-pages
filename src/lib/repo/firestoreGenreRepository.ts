import {
  arrayRemove,
  collection,
  deleteField,
  doc,
  onSnapshot,
  setDoc,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { chunkBy } from "../chunk";
import {
  genreNameSchema,
  newCustomGenreId,
  parseGenreSetting,
  type GenreSetting,
} from "../genreCatalog";
import { isCustomGenreId } from "../genres";
import type { GenreRepository } from "./genreRepository";

/** Firestore takes 500 writes in a batch: stay well under it. */
const BATCH_MAX_WRITES = 400;

/**
 * Builds the repository of her types on top of Firestore: the settings live at
 * `users/{uid}/genres/{genreId}`, next to her books.
 *
 * @param db - The Firestore instance.
 * @param uid - The signed-in person's uid.
 * @param now - The clock, in ms since 1970 (a parameter so tests can fix it).
 * @param newId - Makes the id of a new type (a parameter so tests can fix it).
 * @returns A repository for that person's types.
 */
export function createFirestoreGenreRepository(
  db: Firestore,
  uid: string,
  now: () => number = Date.now,
  newId: () => string = () => newCustomGenreId(),
): GenreRepository {
  const genres = collection(db, "users", uid, "genres");
  const bookRef = (id: string) => doc(db, "users", uid, "books", id);

  return {
    subscribe(onSettings, onError) {
      return onSnapshot(
        genres,
        (snapshot) => {
          const list: GenreSetting[] = [];
          for (const document of snapshot.docs) {
            const parsed = parseGenreSetting(document.id, document.data());
            if (parsed) list.push(parsed);
          }
          onSettings(list);
        },
        (error) => onError(error),
      );
    },

    create(name) {
      const parsed = genreNameSchema.parse(name);
      const id = newId();
      return {
        id,
        synced: setDoc(doc(genres, id), { name: parsed, updatedAt: now() }),
      };
    },

    async rename(id, name) {
      const parsed = genreNameSchema.parse(name);
      await setDoc(
        doc(genres, id),
        { name: parsed, updatedAt: now() },
        { merge: true },
      );
    },

    async resetName(id) {
      await setDoc(
        doc(genres, id),
        { name: deleteField(), updatedAt: now() },
        { merge: true },
      );
    },

    async remove(id, bookIds) {
      const stamp = now();
      const operations: ((batch: ReturnType<typeof writeBatch>) => void)[] = [
        isCustomGenreId(id)
          ? (batch) => batch.delete(doc(genres, id))
          : (batch) =>
              batch.set(
                doc(genres, id),
                { hidden: true, updatedAt: stamp },
                { merge: true },
              ),
        ...bookIds.map(
          (bookId) => (batch: ReturnType<typeof writeBatch>) =>
            batch.update(bookRef(bookId), {
              genres: arrayRemove(id),
              updatedAt: stamp,
            }),
        ),
      ];
      await Promise.all(
        chunkBy(operations, () => 1, BATCH_MAX_WRITES, Infinity).map(
          (group) => {
            const batch = writeBatch(db);
            for (const operation of group) operation(batch);
            return batch.commit();
          },
        ),
      );
    },

    async put(settings) {
      const stamp = now();
      await Promise.all(
        chunkBy(settings, () => 1, BATCH_MAX_WRITES, Infinity).map((group) => {
          const batch = writeBatch(db);
          for (const { id, name, hidden } of group) {
            batch.set(
              doc(genres, id),
              {
                ...(name === undefined ? {} : { name }),
                ...(hidden ? { hidden: true } : {}),
                updatedAt: stamp,
              },
              { merge: true },
            );
          }
          return batch.commit();
        }),
      );
    },

    async restore(id) {
      await setDoc(
        doc(genres, id),
        { hidden: deleteField(), updatedAt: now() },
        { merge: true },
      );
    },
  };
}
