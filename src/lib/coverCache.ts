/**
 * The covers of her books, kept on the device: a cover is downloaded once, stored in the browser's cache
 * storage and then read from there, so the shelf, the list and the statistics all show it at once (and the
 * second time she opens the app, with no download at all). This is the app's own cache, in the page, so it
 * works while developing too (the service worker, which also keeps covers for offline use, is off then).
 */

/** The name of the store. Change the number to throw every kept cover away. */
const STORE = "cozypages-cover-blobs-1";
/** How many covers are kept; the oldest go first. */
const MAX_KEPT = 600;
/** How long (ms) a download may take. */
const DOWNLOAD_MS = 8000;

/** Pictures already turned into a local address, by their original address. */
const ready = new Map<string, string>();
/** Downloads going on, so the same cover is never fetched twice at the same time. */
const going = new Map<string, Promise<string>>();
/** How long (ms) a cover that could not be downloaded is left alone before it is tried again. */
const RETRY_AFTER_MS = 30_000;
/** Covers that could not be downloaded, and when (so a site that sends no permission is not asked again and again, but a cover that failed for a moment is tried again). */
const failed = new Map<string, number>();

/** Whether a cover failed so recently that it is not worth trying again yet. */
function failedRecently(url: string): boolean {
  const at = failed.get(url);
  if (at === undefined) return false;
  if (Date.now() - at < RETRY_AFTER_MS) return true;
  failed.delete(url);
  return false;
}
let stored = 0;

/** Whether an address is one of a cover on another site (the covers from her device, and our own files, need no keeping). */
function isRemote(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/** The cache storage, or `null` where the browser does not have it (or blocks it). */
async function openStore(): Promise<Cache | null> {
  try {
    return typeof caches === "undefined" ? null : await caches.open(STORE);
  } catch {
    return null;
  }
}

/** Throws the oldest covers away once there are too many (every so often, not at every one). */
async function trim(store: Cache): Promise<void> {
  stored += 1;
  if (stored % 25 !== 0) return;
  const keys = await store.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - MAX_KEPT)))
    await store.delete(key);
}

/** Downloads a cover and keeps it. Throws when it cannot be downloaded or is not a picture. */
async function download(url: string, store: Cache | null): Promise<Blob> {
  const response = await fetch(url, {
    mode: "cors",
    // Not from the browser's own cache: the same picture may have been kept there for an <img>, with no
    // permission (CORS) headers, and a CORS request would fail on that copy.
    cache: "reload",
    signal: AbortSignal.timeout(DOWNLOAD_MS),
  });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.startsWith("image/"))
    throw new Error("not a cover picture");
  // One copy to keep and one to use.
  const copy = response.clone();
  if (store) {
    try {
      await store.put(url, copy);
      await trim(store);
    } catch {
      // The storage is full or blocked: she just downloads it again next time.
    }
  }
  return response.blob();
}

/**
 * The address to show a cover from, as fast as possible: the one already made in this visit, else
 * the copy kept on the device, else a download that is kept for next time. When a cover cannot be
 * downloaded with the browser's permission (some sites send none), its own address is given back and
 * the browser loads it as it always did.
 *
 * @param url - The cover's address (a picture from her device or one of our own files is given back as it is).
 * @returns An address that can be used right away as the source of an image or a texture.
 */
export function coverAddress(url: string): Promise<string> {
  if (!isRemote(url)) return Promise.resolve(url);
  const known = ready.get(url);
  if (known) return Promise.resolve(known);
  if (failedRecently(url)) return Promise.resolve(url);
  const pending = going.get(url);
  if (pending) return pending;
  const work = (async () => {
    try {
      const store = await openStore();
      const kept = store ? await store.match(url) : undefined;
      const blob = kept ? await kept.blob() : await download(url, store);
      const local = URL.createObjectURL(blob);
      ready.set(url, local);
      return local;
    } catch {
      failed.set(url, Date.now());
      return url;
    } finally {
      going.delete(url);
    }
  })();
  going.set(url, work);
  return work;
}

/**
 * The address of a cover if it is already made (so a picture can be drawn on the first frame), or `undefined`.
 *
 * @param url - The cover's address.
 */
export function coverAddressNow(url: string): string | undefined {
  return isRemote(url) ? ready.get(url) : url;
}

/**
 * Downloads and keeps the covers that are not kept yet, a few at a time and without hurrying, so the
 * shelf, the list and the statistics find them ready. It makes no local address (that happens when a
 * cover is first shown).
 *
 * @param urls - The covers' addresses.
 * @param atOnce - How many to download at the same time (4 by default).
 */
export async function warmCovers(
  urls: readonly string[],
  atOnce = 4,
): Promise<void> {
  const store = await openStore();
  if (!store) return;
  const todo = [...new Set(urls.filter(isRemote))];
  const worker = async () => {
    for (let url = todo.shift(); url; url = todo.shift()) {
      if (ready.has(url) || going.has(url)) continue;
      try {
        if (await store.match(url)) continue;
        await download(url, store);
      } catch {
        // A cover that cannot be downloaded now is tried again when it is shown.
      }
    }
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
}
