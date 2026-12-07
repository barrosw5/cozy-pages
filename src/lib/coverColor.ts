import { dominantColor } from "./color";

/** How big the cover is drawn to read its colour (px). */
const SIZE = 48;

/**
 * Takes the main colour from a cover image, to give the book's spine the same
 * colour. Meant to run once, when a cover is added: the colour is then saved
 * with the book (`spineColor`), so the spine is right even offline.
 *
 * The image is drawn small on a canvas and its pixels are read. A browser only
 * allows that for an image from the same origin, or one served with CORS
 * headers (`Access-Control-Allow-Origin`). Google Books covers have none: for
 * those use `spineColorViaServer`.
 *
 * @param url - The address of the image.
 * @returns A lowercase `#rrggbb`, or `null` if the image cannot be read
 *   (it failed to load, the browser blocked the pixels, or it has no usable colour).
 */
export async function spineColorFromImage(url: string): Promise<string | null> {
  try {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = url;
    await image.decode();
    const size = SIZE;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, size, size);
    return dominantColor(context.getImageData(0, 0, size, size).data);
  } catch {
    // Not loaded, or the canvas is tainted by a cross-origin image.
    return null;
  }
}

/**
 * Takes the colour of a cover that the browser may not read directly (Google
 * Books covers have no CORS headers) by getting the image through our own
 * server (`GET /api/covers`), which is the same origin, so the pixels can be read.
 *
 * @param url - The address of the cover.
 * @param token - The person's Firebase ID token.
 * @param fetchImpl - `fetch`, replaceable in tests.
 * @returns A lowercase `#rrggbb`, or `null` if the image could not be fetched or read.
 */
export async function spineColorViaServer(
  url: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  try {
    const response = await fetchImpl(
      `/api/covers?url=${encodeURIComponent(url)}`,
      {
        headers: { authorization: `Bearer ${token}` },
      },
    );
    if (!response.ok) return null;
    const bitmap = await createImageBitmap(await response.blob());
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, SIZE, SIZE);
    return dominantColor(context.getImageData(0, 0, SIZE, SIZE).data);
  } catch {
    return null;
  }
}
