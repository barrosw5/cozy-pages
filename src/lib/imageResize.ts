import { BOOK_LIMITS } from "./books";

/** The tallest a saved cover is (px). Covers are shown at most a few hundred pixels tall. */
const MAX_HEIGHT = 600;

/**
 * The size an image should have to fit in a box, keeping its shape and never growing it.
 *
 * @param width - The image's width.
 * @param height - The image's height.
 * @param max - The most that the longer side may be.
 * @returns The new width and height, rounded, at least 1 each.
 */
export function fitWithin(
  width: number,
  height: number,
  max: number,
): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/**
 * Makes a picture from her device small enough to keep inside the book: scaled
 * to at most 600 px tall and saved as a JPEG, with the quality lowered until it fits
 * the limit of a saved cover.
 *
 * @param file - The image file she chose.
 * @returns A `data:image/jpeg;base64,...` address.
 * @throws Error if the file is not an image the browser can read, or cannot be made small enough.
 */
export async function imageFileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_HEIGHT);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The browser cannot draw the picture");
  // A white background, because a transparent PNG would turn black as a JPEG.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  for (const quality of [0.85, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length <= BOOK_LIMITS.coverImage) return url;
  }
  throw new Error("The picture is too detailed to keep");
}
