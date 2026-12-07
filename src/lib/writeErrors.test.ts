import { afterEach, describe, expect, it, vi } from "vitest";
import {
  dismissWriteError,
  getWriteError,
  reportWriteError,
  subscribeWriteError,
} from "./writeErrors";

afterEach(dismissWriteError);

describe("write errors", () => {
  it("says refused when the database rules refuse a change", () => {
    reportWriteError({
      code: "permission-denied",
      message: "Missing permissions",
    });
    expect(getWriteError()).toBe("refused");
  });

  it("says failed for any other error, and for things that are not errors at all", () => {
    reportWriteError(new Error("boom"));
    expect(getWriteError()).toBe("failed");
    reportWriteError("text");
    expect(getWriteError()).toBe("failed");
  });

  it("tells the followers, and forgets the error once dismissed", () => {
    const listener = vi.fn();
    const stop = subscribeWriteError(listener);
    reportWriteError({ code: "permission-denied" });
    dismissWriteError();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(getWriteError()).toBeNull();
    stop();
  });
});
