"use client";

import { useEffect, useState } from "react";
import type { Book } from "@/lib/books";
import type { ShareRepository } from "@/lib/repo/shareRepository";
import { diffCopies, type PublicBook } from "@/lib/share";
import { reportWriteError } from "@/lib/writeErrors";

/**
 * Keeps the public copies of a shared wishlist in step with her books. While
 * she is sharing, it listens to the copies that really exist and writes only the
 * difference to what the wishlist should show, so every way a book can change
 * (the card, the form, an import, a delete, an edit made offline) is covered, and two tabs
 * or devices agree instead of fighting. Without a share it does nothing.
 *
 * @param repository - The share repository, or `null` when nobody is signed in.
 * @param books - Her books, or `null` while they are loading or cannot be read. Never the demo books.
 */
export function useWishlistSync(
  repository: ShareRepository | null,
  books: readonly Book[] | null,
): void {
  const [shareId, setShareId] = useState<string | null>(null);
  const [copies, setCopies] = useState<Map<string, PublicBook> | null>(null);

  useEffect(() => {
    if (!repository) return;
    return repository.subscribeShare(
      (share) => {
        setShareId(share?.id ?? null);
        if (!share) setCopies(null);
      },
      // Without a share to read (rules, offline with no cache) there is nothing to keep in step.
      () => setShareId(null),
    );
  }, [repository]);

  useEffect(() => {
    if (!repository || !shareId) return;
    return repository.subscribeCopies(shareId, setCopies, () =>
      setCopies(null),
    );
  }, [repository, shareId]);

  useEffect(() => {
    if (!repository || !shareId || !copies || !books) return;
    const changes = diffCopies(books, copies);
    if (changes.upserts.size === 0 && changes.removes.length === 0) return;
    repository.syncCopies(shareId, changes).catch(reportWriteError);
  }, [repository, shareId, copies, books]);
}
