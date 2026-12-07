"use client";

import { useEffect, useState } from "react";
import { SRGBColorSpace, TextureLoader, type Texture } from "three";
import type { Book } from "@/lib/books";
import { coverSource } from "@/lib/cover";
import { coverKey } from "@/lib/coverKey";

/**
 * Loads the cover images of some books as 3D textures.
 *
 * @param books - The books. A book with no cover (neither `coverImage` nor `coverUrl`), or whose image fails to load, just has no texture.
 * @returns The textures by book id, and `done` once every image has loaded or failed.
 *   After the first load `done` stays true while a changed set of covers loads (the
 *   old textures stay until the new ones are ready), so the scene never blinks out.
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
    const loader = new TextureLoader();
    // Covers from other sites (Open Library) can be used as textures only when asked for with CORS.
    loader.setCrossOrigin("anonymous");
    Promise.all(
      books.map(async (book) => {
        const source = coverSource(book);
        if (!source) return null;
        try {
          const texture = await loader.loadAsync(source);
          texture.colorSpace = SRGBColorSpace;
          texture.anisotropy = 8;
          return [book.id, texture] as const;
        } catch {
          // A cover that fails to load leaves the plain cover.
          return null;
        }
      }),
    ).then((loaded) => {
      if (!alive) return;
      const covers: Record<string, Texture> = {};
      for (const entry of loaded) if (entry) covers[entry[0]] = entry[1];
      setState({ key, covers });
    });
    return () => {
      alive = false;
    };
    // `key` stands for the books' covers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { covers: state?.covers ?? {}, done: state !== null };
}
