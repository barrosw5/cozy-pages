import { dominantColor } from "./color";

/**
 * Takes the main colour from a cover image, to give the book's spine the same
 * colour. Meant to run once, when a cover is added: the colour is then saved
 * with the book (`spineColor`), so the spine is right even offline.
 *
 * The image is drawn small on a canvas and its pixels are read. A browser only
 * allows that for an image from the same origin, or one served with CORS
 * headers (`Access-Control-Allow-Origin`). Google Books covers have none, so
 * for those the colour has to be taken on the server (step 8 of the roadmap).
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
    const size = 48;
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
