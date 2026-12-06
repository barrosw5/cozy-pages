"use client";

import { useEffect, useState } from "react";
import { getFirebase } from "@/lib/firebase";
import type { Book, BookPatch } from "@/lib/books";
import { demoBooks } from "@/lib/demoBooks";
import { createFirestoreBookRepository } from "@/lib/repo/firestoreBookRepository";
import { useAuth } from "./useAuth";

/**
 * The signed-in person's books, followed in real time (they work offline too).
 * While the library is empty it shows a few demo books, so there is something
 * to look at; editing them only changes what is on screen.
 *
 * @returns The books, whether they are the demo ones, whether the first read
 *   is still going, and a function to edit a book.
 */
export function useLibraryBooks(): {
  books: Book[];
  demo: boolean;
  loading: boolean;
  update: (id: string, patch: BookPatch) => void;
} {
  const { state } = useAuth();
  const uid = state.status === "signedIn" ? state.user.uid : null;
  const [mine, setMine] = useState<Book[] | null>(null);
  const [demoEdits, setDemoEdits] = useState<Record<string, BookPatch>>({});

  useEffect(() => {
    if (!uid) return;
    const repository = createFirestoreBookRepository(getFirebase().db, uid);
    const stop = repository.subscribe(setMine, () => setMine([]));
    return stop;
  }, [uid]);

  const demo = mine !== null && mine.length === 0;
  const books = demo
    ? demoBooks.map((book) => ({ ...book, ...demoEdits[book.id] }))
    : (mine ?? []);

  return {
    books,
    demo,
    loading: mine === null,
    update: (id, patch) => {
      if (demo) {
        setDemoEdits((edits) => ({
          ...edits,
          [id]: { ...edits[id], ...patch },
        }));
        return;
      }
      if (!uid) return;
      try {
        createFirestoreBookRepository(getFirebase().db, uid).update(id, patch);
      } catch {
        // An invalid edit (the card already checks) is ignored.
      }
    },
  };
}
