import { getIdToken } from "./authToken";
import { spineColorViaServer } from "./coverColor";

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
