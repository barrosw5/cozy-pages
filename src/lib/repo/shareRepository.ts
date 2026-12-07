import type { PublicBook } from "../share";

/** A share of the wishlist: the id in its link and when it was made. */
export type Share = { id: string; createdAt: number };

/**
 * What the app needs to share her wishlist: find her share, make or stop it,
 * and keep the public copies in step with her books. Like the book repository,
 * the screens only know this, so the database behind it can be swapped.
 */
export type ShareRepository = {
  /**
   * Follows her share in real time (it works from the local cache offline).
   *
   * @param onShare - Called with her share, or `null` when she is not sharing.
   * @returns A function that stops following.
   */
  subscribeShare(
    onShare: (share: Share | null) => void,
    onError: (error: Error) => void,
  ): () => void;

  /**
   * Follows the public copies of her share, as they are now on the server (or in the cache).
   *
   * @param shareId - The share.
   * @returns A function that stops following.
   */
  subscribeCopies(
    shareId: string,
    onCopies: (copies: Map<string, PublicBook>) => void,
    onError: (error: Error) => void,
  ): () => void;

  /**
   * Starts sharing: makes a share with a new random id.
   *
   * @returns The new share and a promise that settles when the server has accepted it.
   */
  create(): { share: Share; synced: Promise<void> };

  /**
   * Writes and deletes public copies, in several batches when there are many.
   *
   * @param shareId - The share.
   * @param changes - The copies to write (by book id) and the ids to delete.
   * @throws ZodError if a copy is not valid.
   */
  syncCopies(
    shareId: string,
    changes: {
      upserts: ReadonlyMap<string, PublicBook>;
      removes: readonly string[];
    },
  ): Promise<void>;

  /**
   * Stops sharing: the share is deleted first (the link stops working at once),
   * then the copies are cleaned up.
   */
  stop(shareId: string): Promise<void>;
};

/** What a visitor sees of a shared wishlist. */
export type SharedWishlist =
  | { status: "loading" }
  /** The link is wrong, or sharing was stopped. */
  | { status: "missing" }
  | { status: "ready"; books: { id: string; copy: PublicBook }[] }
  | { status: "failed" };

/**
 * What the public page needs: follow a shared wishlist from its link alone, with no account.
 */
export type SharedWishlistReader = {
  /**
   * Follows a shared wishlist in real time.
   *
   * @param shareId - The id in the link.
   * @param onState - Called at every change.
   * @returns A function that stops following.
   */
  subscribe(
    shareId: string,
    onState: (state: SharedWishlist) => void,
  ): () => void;
};
