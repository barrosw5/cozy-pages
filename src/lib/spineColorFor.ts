import { getIdToken } from "./authToken";
import { spineColorFromImage, spineColorViaServer } from "./coverColor";

/**
 * The spine colour for a cover address, taken through our server so covers
 * from any allowed site can be read. Meant to run once, when a cover is set.
 *
 * @param url - The cover's address.
 * @returns A lowercase `#rrggbb`, or `null` if nobody is signed in or the colour could not be taken.
 */
export async function spineColorFor(url: string): Promise<string | null> {
  const token = await getIdToken();
  return token ? spineColorViaServer(url, token) : null;
}

/**
 * The spine colour for a book's cover, from whichever kind it has: her own
 * picture is read here (it needs no server); an address goes through our server.
 *
 * @param cover - The book's `coverImage` and `coverUrl`.
 * @returns A lowercase `#rrggbb`, or `null` if there is no cover or its colour could not be taken.
 */
export async function spineColorForCover(cover: {
  coverImage?: string;
  coverUrl?: string;
}): Promise<string | null> {
  if (cover.coverImage) return spineColorFromImage(cover.coverImage);
  return cover.coverUrl ? spineColorFor(cover.coverUrl) : null;
}
