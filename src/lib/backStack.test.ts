import { describe, expect, it } from "vitest";
import { createBackStack, LAYER_KEY, type BackHost } from "./backStack";

/**
 * A browser history in memory: entries, the current one, and `back` that fires `popstate` later
 * (as a browser does), when `settle` is called.
 */
function fakeBrowser(initialState: unknown = { __NA: true }) {
  const entries: unknown[] = [initialState];
  let index = 0;
  const listeners: ((event: Event) => void)[] = [];
  const clickListeners: ((event: Event) => void)[] = [];
  let clock = 0;
  const microtasks: (() => void)[] = [];
  const traversals: number[] = [];

  const go = (delta: number) => {
    const next = index + delta;
    if (next < 0) {
      left = true;
      return;
    }
    index = next;
    for (const listener of listeners)
      listener({ state: entries[index] } as unknown as Event);
  };
  let left = false;

  const host: BackHost = {
    history: {
      get state() {
        return entries[index];
      },
      pushState(state: unknown) {
        entries.splice(index + 1);
        entries.push(state);
        index += 1;
      },
      replaceState(state: unknown) {
        entries[index] = state;
      },
      back() {
        traversals.push(-1);
      },
    } as BackHost["history"],
    addEventListener: (type, listener) => {
      if (type === "click") clickListeners.push(listener);
      else listeners.push(listener);
    },
    queueMicrotask: (callback) => microtasks.push(callback),
    now: () => clock,
    origin: "https://app.test",
  };

  return {
    host,
    /** Runs the queued microtasks, then the queued traversals, until nothing is left. */
    settle() {
      while (microtasks.length > 0 || traversals.length > 0) {
        while (microtasks.length > 0) microtasks.shift()!();
        while (traversals.length > 0) go(traversals.shift()!);
      }
    },
    /** She clicks a link (the target's `closest` finds it, as in a page). */
    clickLink(link: { origin: string; target?: string }) {
      const element = { closest: () => ({ target: "", ...link }) };
      for (const listener of clickListeners)
        listener({ target: element } as unknown as Event);
    },
    /** Time goes by. */
    wait(ms: number) {
      clock += ms;
    },
    /** She presses the back button. */
    pressBack() {
      go(-1);
      this.settle();
    },
    get length() {
      return entries.length;
    },
    get index() {
      return index;
    },
    get leftTheApp() {
      return left;
    },
    get state() {
      return entries[index];
    },
  };
}

describe("the back stack", () => {
  it("closes the open layer on back, and stays in the app", () => {
    const browser = fakeBrowser();
    const stack = createBackStack(browser.host, "t");
    let closed = 0;
    stack.push(() => (closed += 1));
    expect(browser.index).toBe(1);
    // Next's own state is kept in the new entry.
    expect(browser.state).toMatchObject({ __NA: true, [LAYER_KEY]: "t:1" });

    browser.pressBack();
    expect(closed).toBe(1);
    expect(browser.index).toBe(0);
    expect(browser.leftTheApp).toBe(false);
    expect(stack.size()).toBe(0);
  });

  it("takes the entry away when the layer closes by itself, so the next back leaves normally", () => {
    const browser = fakeBrowser();
    const stack = createBackStack(browser.host, "t");
    let closed = 0;
    const release = stack.push(() => (closed += 1));
    release();
    browser.settle();
    expect(browser.index).toBe(0);
    expect(closed).toBe(0);

    browser.pressBack();
    expect(browser.leftTheApp).toBe(true);
  });

  it("closes nested layers one back at a time, top first", () => {
    const browser = fakeBrowser();
    const stack = createBackStack(browser.host, "t");
    const closed: string[] = [];
    stack.push(() => closed.push("book"));
    stack.push(() => closed.push("sheet"));

    browser.pressBack();
    expect(closed).toEqual(["sheet"]);
    browser.pressBack();
    expect(closed).toEqual(["sheet", "book"]);
    expect(browser.index).toBe(0);
  });

  it("lets one layer give way to another at once without piling up entries", () => {
    const browser = fakeBrowser();
    const stack = createBackStack(browser.host, "t");
    const closed: string[] = [];
    const releaseBook = stack.push(() => closed.push("book"));
    // The book's sheet closes and the edit sheet opens in the same moment.
    releaseBook();
    stack.push(() => closed.push("edit"));
    browser.settle();
    expect(browser.index).toBe(1);
    expect(browser.length).toBe(2);

    browser.pressBack();
    expect(closed).toEqual(["edit"]);
    expect(browser.index).toBe(0);
  });

  it("takes away every entry when two layers close at once, top first", () => {
    const browser = fakeBrowser();
    const stack = createBackStack(browser.host, "t");
    const closed: string[] = [];
    stack.push(() => closed.push("list"));
    const releaseSheet = stack.push(() => closed.push("sheet"));
    const releaseAsk = stack.push(() => closed.push("ask"));
    // She confirms a delete: the question closes, then the sheet of the deleted book.
    releaseAsk();
    releaseSheet();
    browser.settle();
    expect(browser.index).toBe(1);
    browser.pressBack();
    expect(closed).toEqual(["list"]);
    expect(browser.index).toBe(0);
  });

  it("does nothing more when the layer that went back releases itself", () => {
    const browser = fakeBrowser();
    const stack = createBackStack(browser.host, "t");
    let release = () => {};
    // Closing it (after its animation) releases it, as the components do.
    release = stack.push(() => release());
    browser.pressBack();
    expect(browser.index).toBe(0);
    expect(browser.leftTheApp).toBe(false);
  });

  it("leaves the entry when the layer closes because she follows a link, so the navigation is not undone", () => {
    const browser = fakeBrowser();
    const stack = createBackStack(browser.host, "t");
    const release = stack.push(() => {});
    // A link of the account menu: the menu closes as the page starts to change.
    browser.clickLink({ origin: "https://app.test" });
    release();
    browser.settle();
    expect(browser.index).toBe(1);
    browser.wait(5000);

    // The next layer takes the entry that was left, instead of piling up another.
    const other = stack.push(() => {});
    expect(browser.index).toBe(1);
    expect(browser.length).toBe(2);
    // A link that leaves the app does not count, nor does a click long ago.
    browser.clickLink({ origin: "https://elsewhere.test" });
    other();
    browser.settle();
    expect(browser.index).toBe(0);
    const late = stack.push(() => {});
    browser.clickLink({ origin: "https://app.test" });
    browser.wait(5000);
    late();
    browser.settle();
    expect(browser.index).toBe(0);
  });

  it("skips the entry of a layer that is gone, such as one left by a reload", () => {
    const browser = fakeBrowser({ __NA: true });
    // An entry left by an earlier visit of the page, which had a sheet open, then the page again.
    browser.host.history.pushState({ __NA: true, [LAYER_KEY]: "old:1" }, "");
    browser.host.history.pushState({ __NA: true }, "");
    const stack = createBackStack(browser.host, "t");
    let closed = 0;
    stack.push(() => (closed += 1));

    browser.pressBack();
    expect(closed).toBe(1);
    expect(browser.index).toBe(2);
    // The next back lands on the old entry, which has nothing to close: it goes on past it.
    browser.pressBack();
    expect(browser.index).toBe(0);
  });

  it("reuses the entry it starts on when that entry's layer is gone", () => {
    const browser = fakeBrowser({ __NA: true });
    browser.host.history.pushState({ __NA: true, [LAYER_KEY]: "old:1" }, "");
    const stack = createBackStack(browser.host, "t");
    stack.push(() => {});
    expect(browser.length).toBe(2);
    browser.pressBack();
    expect(browser.index).toBe(0);
  });
});
