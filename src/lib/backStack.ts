/**
 * The back button (and the back gesture) closes what is open on top of the page instead of
 * leaving the app: a sheet, a dialog, a menu, the open book on the shelf, a sheet of the library.
 *
 * Each thing that opens is a layer. Opening one adds an entry to the browser's history, at the
 * same address (Next keeps its own state in it, so going back to it is not a navigation). Going
 * back closes the layers above the entry it lands on. A layer closed another way (its button,
 * Escape, a swipe) takes its entry away again, so the next back does what she expects; but not
 * when it closed because she followed a link (taking the entry away would undo the navigation):
 * that entry stays, and a back that lands on it goes on past it.
 */

/** What the stack needs from the browser (a parameter so tests can give a fake one). */
export type BackHost = {
  history: Pick<History, "state" | "pushState" | "replaceState" | "back">;
  /** Listens to `popstate`, and to clicks (in the capture phase, to see a link being followed). */
  addEventListener: (
    type: "popstate" | "click",
    listener: (event: Event) => void,
  ) => void;
  queueMicrotask: (callback: () => void) => void;
  /** The clock, in ms. */
  now: () => number;
  /** The page's origin, to tell a link of the app from one that leaves it. */
  origin: string;
};

/** How long (ms) after a click on a link of the app a navigation is taken to be on its way. */
const NAVIGATION_GRACE_MS = 1500;

/** The key of the history state that holds the id of the layer an entry belongs to. */
export const LAYER_KEY = "cozyLayer";

type Layer = { id: string; close: () => void };

/** The stack of one page: the layers open now, oldest first. */
export type BackStack = {
  /**
   * Opens a layer: adds a history entry for it.
   *
   * @param close - Closes the layer (called when she goes back while it is the top one).
   * @returns `release`, to call when the layer has closed for any reason. It takes the layer's
   *   history entry away when the layer closed by itself (not by going back).
   */
  push: (close: () => void) => () => void;
  /** How many layers are open (for tests). */
  size: () => number;
};

/** Reads the layer id of a history state, if it has one. */
function layerOf(state: unknown): string | undefined {
  if (typeof state !== "object" || state === null) return undefined;
  const value = (state as Record<string, unknown>)[LAYER_KEY];
  return typeof value === "string" ? value : undefined;
}

/**
 * Makes the stack of a page.
 *
 * @param host - The browser (the real one by default).
 * @param loadId - What makes the ids of this page unique (an entry left by an earlier visit is
 *   never mistaken for a layer of this one).
 * @returns The stack.
 */
export function createBackStack(
  host: BackHost,
  loadId: string = Math.random().toString(36).slice(2),
): BackStack {
  const layers: Layer[] = [];
  let count = 0;
  /** How many `popstate` events come from our own `history.back()` and must be ignored. */
  let ownBacks = 0;
  /** A layer that closed by itself in this task: its entry is taken away at the end of the task, unless a new layer reuses it. */
  let leaving: string | null = null;
  /** Until when a link of the app she clicked may still be navigating. */
  let navigatingUntil = 0;

  host.addEventListener("click", (event) => {
    const target = (event as MouseEvent).target as Element | null;
    const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!link || (link.target && link.target !== "_self")) return;
    if (link.origin !== host.origin) return;
    navigatingUntil = host.now() + NAVIGATION_GRACE_MS;
  });

  host.addEventListener("popstate", (popstate) => {
    const event = popstate as PopStateEvent;
    if (ownBacks > 0) {
      ownBacks -= 1;
      // Two layers closed at once (a question, then the sheet under it): the entry below was
      // left too, so the back goes on until it reaches an entry that still has a layer.
      const landed = layerOf(event.state);
      if (landed && !layers.some((l) => l.id === landed)) {
        ownBacks += 1;
        host.history.back();
      }
      return;
    }
    const target = layerOf(event.state);
    const index = target ? layers.findIndex((l) => l.id === target) : -1;
    const above = layers.splice(index + 1);
    if (above.length === 0) {
      // An entry of a layer that is gone (closed while another entry was on top, or before a
      // reload): there is nothing to close here, so the back goes on to the entry before it.
      if (target && index === -1) host.history.back();
      return;
    }
    for (const layer of above.reverse()) layer.close();
  });

  return {
    push(close) {
      count += 1;
      const id = `${loadId}:${count}`;
      const state = { ...(host.history.state ?? {}), [LAYER_KEY]: id };
      const current = layerOf(host.history.state);
      if (current && !layers.some((l) => l.id === current)) {
        // The entry on top belongs to a layer that is gone (one gave way to another at once, like a
        // book's sheet to its edit sheet, or one that closed as she followed a link): the new layer
        // takes it, so entries never pile up and one back still closes it.
        if (leaving === current) leaving = null;
        host.history.replaceState(state, "");
      } else {
        host.history.pushState(state, "");
      }
      layers.push({ id, close });
      return () => {
        const index = layers.findIndex((l) => l.id === id);
        // Gone already: she went back, which took the entry away.
        if (index === -1) return;
        layers.splice(index, 1);
        // Only the top entry can be taken away; another one stays and is skipped later. While she
        // follows a link, it stays too: going back now would cancel the page she asked for.
        if (layerOf(host.history.state) !== id) return;
        if (host.now() < navigatingUntil) return;
        leaving = id;
        host.queueMicrotask(() => {
          if (leaving !== id) return;
          leaving = null;
          ownBacks += 1;
          host.history.back();
        });
      };
    },
    size: () => layers.length,
  };
}

let shared: BackStack | null = null;

/**
 * The stack of this page, made the first time it is asked for (in the browser only).
 *
 * @returns The stack, or `null` on the server.
 */
export function backStack(): BackStack | null {
  if (typeof window === "undefined") return null;
  shared ??= createBackStack({
    history: window.history,
    addEventListener: (type, listener) =>
      // Clicks are seen in the capture phase, before a link's own handler starts the navigation.
      window.addEventListener(type, listener, type === "click"),
    queueMicrotask: (callback) => window.queueMicrotask(callback),
    now: () => performance.now(),
    origin: window.location.origin,
  });
  return shared;
}
