"use client";

import { useEffect, useState } from "react";
import { SRGBColorSpace, TextureLoader, type Texture } from "three";
import type { Book } from "@/lib/books";
import { coverSource } from "@/lib/cover";
import { coverAddress } from "@/lib/coverCache";
import { coverKey } from "@/lib/coverKey";

/** How long (ms) a cover may take before the scene stops waiting for it (it still joins if it arrives later). */
const COVER_WAIT_MS = 6000;
/** The longest (ms) the scene waits for all of the covers together before it opens with the ones it has. */
const SCENE_WAIT_MS = 3500;
/** How many covers load at the same time (a slow site and a full connection make every one of them slower). */
const AT_ONCE = 6;
/** How long (ms) late covers are gathered before the scene is told, so they come in together. */
const GATHER_MS = 150;

/**
 * Loads the cover images of some books as 3D textures, a few at a time. The scene does not wait for
 * a slow or broken cover: it opens when every cover has loaded or failed, or after `SCENE_WAIT_MS`,
 * whichever comes first, and the covers that arrive later are added as they come (a book has its plain
 * cover until then). That used to wait for all of them, so one slow image held up the whole shelf.
 *
 * @param books - The books. A book with no cover (neither `coverImage` nor `coverUrl`), or whose image fails to load, just has no texture.
 * @returns The textures by book id, and `done` once the scene may open. After the first time `done`
 *   stays true while a changed set of covers loads (the old textures stay until the new ones are ready),
 *   so the scene never blinks out.
 */
export function useCovers(books: Book[]): {
  covers: Record<string, Texture>;
  done: boolean;
} {
  const [state, setState] = useState<{
    key: string;
    covers: Record<string, Texture>;
  } | null>(null);
  const key = coverKey(books);

  useEffect(() => {
    let alive = true;
    let released = false;
    let gather: ReturnType<typeof setTimeout> | undefined;
    const found: Record<string, Texture> = {};
    const loader = new TextureLoader();
    // Covers from other sites (Open Library) can be used as textures only when asked for with CORS.
    loader.setCrossOrigin("anonymous");
    const queue = books.filter((book) => coverSource(book));
    let next = 0;
    let waiting = queue.length;

    const publish = () => {
      if (alive) setState({ key, covers: { ...found } });
    };
    const release = () => {
      released = true;
      clearTimeout(sceneTimer);
      publish();
    };
    const sceneTimer = setTimeout(release, SCENE_WAIT_MS);

    /** Loads one cover; the worker goes on to the next one when it has loaded, failed or taken too long. */
    const loadOne = (book: Book) =>
      new Promise<void>((resolve) => {
        let settled = false;
        const settle = () => {
          if (settled) return;
          settled = true;
          waiting -= 1;
          if (waiting === 0) release();
          resolve();
        };
        const timer = setTimeout(settle, COVER_WAIT_MS);
        // The copy kept on the device (made at once the second time), so the shelf does not wait for the network.
        void coverAddress(coverSource(book)!).then((address) =>
          loader.load(
            address,
            (texture) => {
              texture.colorSpace = SRGBColorSpace;
              texture.anisotropy = 8;
              found[book.id] = texture;
              // A cover that comes after the scene opened is added with the others that come at about the same time.
              if (released && alive && gather === undefined) {
                gather = setTimeout(() => {
                  gather = undefined;
                  publish();
                }, GATHER_MS);
              }
              clearTimeout(timer);
              settle();
            },
            undefined,
            () => {
              // A cover that fails to load leaves the plain cover.
              clearTimeout(timer);
              settle();
            },
          ),
        );
      });
    const worker = async () => {
      while (alive && next < queue.length) await loadOne(queue[next++]!);
    };

    if (queue.length === 0) release();
    for (let i = 0; i < Math.min(AT_ONCE, queue.length); i += 1) void worker();
    return () => {
      alive = false;
      clearTimeout(sceneTimer);
      clearTimeout(gather);
    };
    // `key` stands for the books' covers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { covers: state?.covers ?? {}, done: state !== null };
}
