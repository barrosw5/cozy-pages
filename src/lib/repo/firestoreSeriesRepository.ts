import {
  collection,
  deleteField,
  doc,
  onSnapshot,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { chunkBy } from "../chunk";
import {
  parseSeries,
  seriesIdFor,
  seriesInputSchema,
  type Series,
} from "../series";
import type { SeriesRepository } from "./seriesRepository";

/** Firestore takes 500 writes in a batch: stay well under it. */
const BATCH_MAX_WRITES = 400;

/** What a series document holds, without `undefined` (Firestore refuses it). */
function seriesData(
  input: { name: string; totalVolumes?: number },
  createdAt: number,
  updatedAt: number,
) {
  return {
    name: input.name,
    ...(input.totalVolumes === undefined
      ? {}
      : { totalVolumes: input.totalVolumes }),
    createdAt,
    updatedAt,
  };
}

/**
 * Builds the series repository on top of Firestore: series live at
 * `users/{uid}/series/{seriesId}`, next to her books.
 *
 * @param db - The Firestore instance.
 * @param uid - The signed-in person's uid.
 * @param now - The clock, in ms since 1970 (a parameter so tests can fix it).
 * @returns A repository for that person's series.
 */
export function createFirestoreSeriesRepository(
  db: Firestore,
  uid: string,
  now: () => number = Date.now,
): SeriesRepository {
  const seriesCollection = collection(db, "users", uid, "series");
  const bookRef = (id: string) => doc(db, "users", uid, "books", id);

  /** Runs many writes as several batches, all of them started at once. */
  const commit = async (
    operations: readonly ((batch: ReturnType<typeof writeBatch>) => void)[],
  ) => {
    await Promise.all(
      chunkBy(operations, () => 1, BATCH_MAX_WRITES, Infinity).map((group) => {
        const batch = writeBatch(db);
        for (const operation of group) operation(batch);
        return batch.commit();
      }),
    );
  };

  return {
    subscribe(onSeries, onError) {
      return onSnapshot(
        seriesCollection,
        (snapshot) => {
          const list: Series[] = [];
          for (const document of snapshot.docs) {
            const parsed = parseSeries(document.id, document.data());
            if (parsed) list.push(parsed);
          }
          onSeries(list);
        },
        (error) => onError(error),
      );
    },

    save(input) {
      const parsed = seriesInputSchema.parse(input);
      const id = seriesIdFor(parsed.name);
      const stamp = now();
      const batch = writeBatch(db);
      batch.set(doc(seriesCollection, id), seriesData(parsed, stamp, stamp));
      return { id, synced: batch.commit() };
    },

    edit(id, input, bookIds) {
      const parsed = seriesInputSchema.parse(input);
      const newId = seriesIdFor(parsed.name);
      const stamp = now();
      const operations: ((batch: ReturnType<typeof writeBatch>) => void)[] = [
        (batch) =>
          batch.set(
            doc(seriesCollection, newId),
            seriesData(parsed, stamp, stamp),
          ),
      ];
      if (newId !== id) {
        operations.push((batch) => batch.delete(doc(seriesCollection, id)));
        for (const bookId of bookIds) {
          operations.push((batch) =>
            batch.update(bookRef(bookId), {
              seriesId: newId,
              updatedAt: stamp,
            }),
          );
        }
      }
      return { id: newId, synced: commit(operations) };
    },

    async remove(id, bookIds) {
      const stamp = now();
      await commit([
        (batch) => batch.delete(doc(seriesCollection, id)),
        ...bookIds.map(
          (bookId) => (batch: ReturnType<typeof writeBatch>) =>
            batch.update(bookRef(bookId), {
              seriesId: deleteField(),
              updatedAt: stamp,
            }),
        ),
      ]);
    },

    async migrate(plan) {
      const stamp = now();
      await commit([
        ...plan.create.map(
          ({ id, name }) =>
            (batch: ReturnType<typeof writeBatch>) =>
              batch.set(
                doc(seriesCollection, id),
                seriesData({ name }, stamp, stamp),
              ),
        ),
        ...plan.link.map(
          ({ bookId, seriesId }) =>
            (batch: ReturnType<typeof writeBatch>) =>
              batch.update(bookRef(bookId), {
                seriesId,
                // The name now lives in the series: the plain text goes.
                series: deleteField(),
                updatedAt: stamp,
              }),
        ),
      ]);
    },
  };
}
