import { describe, expect, it } from "vitest";
import { requestLookup } from "./lookupClient";

const found = {
  result: {
    isbn: "9780141439518",
    title: "Pride and Prejudice",
    authors: ["Jane Austen"],
    covers: [],
  },
};
const answer = (response: Response) => (async () => response) as typeof fetch;

describe("requestLookup", () => {
  it("sends the token and reads a found book", async () => {
    let sent: RequestInit | undefined;
    const fetchImpl = (async (_url: RequestInfo | URL, init?: RequestInit) => {
      sent = init;
      return Response.json(found);
    }) as typeof fetch;
    const outcome = await requestLookup("978-0-14-143951-8", "tok", fetchImpl);
    expect(outcome).toMatchObject({
      status: "found",
      result: { title: "Pride and Prejudice" },
    });
    expect(sent?.headers).toEqual({ authorization: "Bearer tok" });
  });

  it("maps each status of the server", async () => {
    const status = async (code: number) =>
      (
        await requestLookup(
          "1",
          "t",
          answer(new Response("{}", { status: code })),
        )
      ).status;
    expect(await status(401)).toBe("unauthorized");
    expect(await status(400)).toBe("invalid_isbn");
    expect(await status(404)).toBe("not_found");
    expect(await status(502)).toBe("unavailable");
  });

  it("says unavailable for an answer that is not a valid book", async () => {
    expect(
      (
        await requestLookup(
          "1",
          "t",
          answer(Response.json({ result: { title: 1 } })),
        )
      ).status,
    ).toBe("unavailable");
  });

  it("says offline when the server cannot be reached", async () => {
    const fetchImpl = (async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;
    expect((await requestLookup("1", "t", fetchImpl)).status).toBe("offline");
  });
});
