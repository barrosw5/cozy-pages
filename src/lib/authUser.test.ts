import { describe, expect, it } from "vitest";
import {
  isSignInCancelled,
  shouldFallbackToRedirect,
  toAuthState,
} from "./authUser";

describe("toAuthState", () => {
  it("is signedOut without a user", () => {
    expect(toAuthState(null)).toEqual({ status: "signedOut" });
  });

  it("keeps only uid, email and name for a user", () => {
    const firebaseUser = {
      uid: "u1",
      email: "a@b.pt",
      displayName: "Ana",
      phoneNumber: "123",
    };
    expect(toAuthState(firebaseUser)).toEqual({
      status: "signedIn",
      user: { uid: "u1", email: "a@b.pt", displayName: "Ana" },
    });
  });
});

describe("shouldFallbackToRedirect", () => {
  it("falls back to redirect when the popup is blocked", () => {
    expect(shouldFallbackToRedirect({ code: "auth/popup-blocked" })).toBe(true);
  });

  it("does not fall back to redirect on other errors", () => {
    expect(
      shouldFallbackToRedirect({ code: "auth/network-request-failed" }),
    ).toBe(false);
    expect(shouldFallbackToRedirect(new Error("x"))).toBe(false);
    expect(shouldFallbackToRedirect(null)).toBe(false);
  });
});

describe("isSignInCancelled", () => {
  it("recognises a popup closed by the user", () => {
    expect(isSignInCancelled({ code: "auth/popup-closed-by-user" })).toBe(true);
  });

  it("does not mistake other errors for a cancel", () => {
    expect(isSignInCancelled({ code: "auth/popup-blocked" })).toBe(false);
  });
});
