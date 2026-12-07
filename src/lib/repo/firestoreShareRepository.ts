import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { chunkBy } from "../chunk";
import {
  newShareId,
  publicBookSchema,
  storedCopySchema,
  type PublicBook,
} from "../share";
import type {
  Share,
  ShareRepository,
  SharedWishlist,
  SharedWishlistReader,
} from "./shareRepository";

/** Firestore takes 500 writes in a batch: stay well under it. */
const BATCH_MAX_WRITES = 400;

/** Reads a stored copy, or `null` when the document is not a valid copy. */
function readCopy(data: unknown): PublicBook | null {
  const parsed = storedCopySchema.safeParse(data);
  if (!parsed.success) return null;
  const { updatedAt, ...copy } = parsed.data;
  void updatedAt;
  return copy;
}

/**
 * Builds the share repository on top of Firestore. A share is the document
 * `shares/{shareId}` (who owns it); the public copies of the wishlist books
 * live under their owner, at `users/{uid}/shares/{shareId}/books/{bookId}`.
 *
 * @param db - The Firestore instance.
 * @param uid - The signed-in person's uid.
 * @param now - The clock, in ms since 1970 (a parameter so tests can fix it).
 * @returns A repository for that person's share.
 */
export function createFirestoreShareRepository(
  db: Firestore,
  uid: string,
  now: () => number = Date.now,
): ShareRepository {
  const copiesOf = (shareId: string) =>
    collection(db, "users", uid, "shares", shareId, "books");

  return {
    subscribeShare(onShare, onError) {
      return onSnapshot(
        query(collection(db, "shares"), where("ownerUid", "==", uid)),
        (snapshot) => {
          const first = snapshot.docs[0];
          const createdAt = first?.data().createdAt;
          onShare(
            first && typeof createdAt === "number"
              ? { id: first.id, createdAt }
              : null,
          );
        },
        (error) => onError(error),
      );
    },

    subscribeCopies(shareId, onCopies, onError) {
      return onSnapshot(
        copiesOf(shareId),
        (snapshot) => {
          const copies = new Map<string, PublicBook>();
          for (const document of snapshot.docs) {
            const copy = readCopy(document.data());
            if (copy) copies.set(document.id, copy);
          }
          onCopies(copies);
        },
        (error) => onError(error),
      );
    },

    create() {
      const share: Share = { id: newShareId(), createdAt: now() };
      return {
        share,
        synced: setDoc(doc(db, "shares", share.id), {
          ownerUid: uid,
          createdAt: share.createdAt,
        }),
      };
    },

    async syncCopies(shareId, changes) {
      const stamp = now();
      const writes = [...changes.upserts].map(([id, copy]) => ({
        id,
        data: { ...publicBookSchema.parse(copy), updatedAt: stamp },
      }));
      const operations = [
        ...writes.map((write) => ({ kind: "set" as const, ...write })),
        ...changes.removes.map((id) => ({ kind: "delete" as const, id })),
      ];
      await Promise.all(
        chunkBy(operations, () => 1, BATCH_MAX_WRITES, Infinity).map(
          (group) => {
            const batch = writeBatch(db);
            for (const operation of group) {
              const ref = doc(copiesOf(shareId), operation.id);
              if (operation.kind === "set") batch.set(ref, operation.data);
              else batch.delete(ref);
            }
            return batch.commit();
          },
        ),
      );
    },

    async stop(shareId) {
      // The share goes first, so the link stops working at once; the copies are tidied up after.
      await deleteDoc(doc(db, "shares", shareId));
      const copies = await getDocs(copiesOf(shareId));
      await Promise.all(
        chunkBy(copies.docs, () => 1, BATCH_MAX_WRITES, Infinity).map(
          (group) => {
            const batch = writeBatch(db);
            for (const document of group) batch.delete(document.ref);
            return batch.commit();
          },
        ),
      );
    },
  };
}

/**
 * Builds the reader of shared wishlists: it needs no account, only the id in
 * the link. It reads the share (to know whose it is) and then the copies, both in real time.
 *
 * @param db - The Firestore instance.
 * @returns The reader.
 */
export function createFirestoreSharedWishlistReader(
  db: Firestore,
): SharedWishlistReader {
  return {
    subscribe(shareId, onState) {
      let stopCopies: (() => void) | null = null;
      let ownerUid: string | null = null;
      const say = (state: SharedWishlist) => onState(state);

      const stopShare = onSnapshot(
        doc(db, "shares", shareId),
        (snapshot) => {
          const owner = snapshot.exists() ? snapshot.data().ownerUid : null;
          if (typeof owner !== "string") {
            // The link is wrong, or sharing was stopped.
            stopCopies?.();
            stopCopies = null;
            ownerUid = null;
            say({ status: "missing" });
            return;
          }
          if (owner === ownerUid) return;
          stopCopies?.();
          ownerUid = owner;
          stopCopies = onSnapshot(
            collection(db, "users", owner, "shares", shareId, "books"),
            (copies) => {
              const books: { id: string; copy: PublicBook }[] = [];
              for (const document of copies.docs) {
                const copy = readCopy(document.data());
                if (copy) books.push({ id: document.id, copy });
              }
              say({ status: "ready", books });
            },
            // Reading the copies is refused once the share has been stopped.
            () => say({ status: "missing" }),
          );
        },
        () => say({ status: "failed" }),
      );

      return () => {
        stopShare();
        stopCopies?.();
      };
    },
  };
}
