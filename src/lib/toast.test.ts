import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  dismissToast,
  getToast,
  savedKind,
  showToast,
  subscribeToast,
  TOAST_MS,
} from "./toast";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  dismissToast();
  vi.useRealTimers();
});

describe("toast", () => {
  it("shows a message, tells the listeners, and hides it by itself", () => {
    const listener = vi.fn();
    const stop = subscribeToast(listener);
    showToast("saved");
    expect(getToast()?.kind).toBe("saved");
    expect(listener).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(TOAST_MS);
    expect(getToast()).toBeNull();
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
  });

  it("shows the same message again as a new one, and restarts the clock", () => {
    showToast("saved");
    const first = getToast();
    vi.advanceTimersByTime(TOAST_MS - 100);
    showToast("saved");
    expect(getToast()?.id).not.toBe(first?.id);
    vi.advanceTimersByTime(200);
    // The old timer did not hide the new message.
    expect(getToast()).not.toBeNull();
    vi.advanceTimersByTime(TOAST_MS);
    expect(getToast()).toBeNull();
  });

  it("stops telling a listener that left", () => {
    const listener = vi.fn();
    subscribeToast(listener)();
    showToast("added");
    expect(listener).not.toHaveBeenCalled();
  });
});

describe("savedKind", () => {
  it("says the change is kept on the device when there is no connection", () => {
    expect(savedKind("saved", true)).toBe("saved");
    expect(savedKind("saved", false)).toBe("savedOffline");
    expect(savedKind("added", true)).toBe("added");
    expect(savedKind("added", false)).toBe("addedOffline");
  });
});
