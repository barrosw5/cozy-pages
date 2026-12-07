import { describe, expect, it, vi } from "vitest";
import { bearerToken, verifyIdToken } from "./idToken";

describe("verifyIdToken", () => {
  it("gives the uid for a token Google accepts", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ users: [{ localId: "abc123" }] }),
    ) as unknown as typeof fetch;
    expect(await verifyIdToken("tok", "key", fetchImpl)).toBe("abc123");
    const call = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock
      .calls[0] as [string, RequestInit];
    expect(call[0]).toContain("key=key");
    expect(call[1].body).toBe(JSON.stringify({ idToken: "tok" }));
  });

  it("gives null for a refused token, a strange answer and a network failure", async () => {
    expect(
      await verifyIdToken(
        "t",
        "k",
        (async () => new Response("{}", { status: 400 })) as typeof fetch,
      ),
    ).toBeNull();
    expect(
      await verifyIdToken("t", "k", (async () =>
        Response.json({ users: [] })) as typeof fetch),
    ).toBeNull();
    expect(
      await verifyIdToken("t", "k", (async () => {
        throw new Error("offline");
      }) as typeof fetch),
    ).toBeNull();
  });
});

describe("bearerToken", () => {
  it("reads a Bearer header", () => {
    expect(bearerToken("Bearer abc.def")).toBe("abc.def");
    expect(bearerToken("bearer abc")).toBe("abc");
  });
  it("gives null for anything else", () => {
    expect(bearerToken(null)).toBeNull();
    expect(bearerToken("Basic abc")).toBeNull();
    expect(bearerToken("Bearer")).toBeNull();
  });
});
