import { describe, expect, it } from "vitest";
import { lookupIsbn } from "./lookupIsbn";

const google = {
  items: [
    {
      volumeInfo: {
        title: "Pride and Prejudice",
        authors: ["Jane Austen"],
        pageCount: 400,
      },
    },
  ],
};
const openLibrary = {
  "ISBN:9780141439518": {
    title: "Pride and Prejudice",
    publishers: [{ name: "Penguin Books" }],
    cover: { large: "https://covers.openlibrary.org/b/id/1-L.jpg" },
  },
};

/** A fetch that answers each provider as told. */
function fake(answers: {
  google?: Response;
  openLibrary?: Response;
  throwGoogle?: boolean;
}): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("googleapis.com")) {
      if (answers.throwGoogle) throw new Error("network");
      return answers.google ?? Response.json({});
    }
    return answers.openLibrary ?? Response.json({});
  }) as typeof fetch;
}

describe("lookupIsbn", () => {
  it("refuses an invalid ISBN without asking anyone", async () => {
    const fetchImpl = (async () => {
      throw new Error("must not be called");
    }) as typeof fetch;
    expect(await lookupIsbn("12345", { fetchImpl })).toEqual({
      status: "invalid_isbn",
    });
  });

  it("joins Google and Open Library, and accepts an ISBN-10", async () => {
    const outcome = await lookupIsbn("0-14-143951-3", {
      googleKey: "k",
      fetchImpl: fake({
        google: Response.json(google),
        openLibrary: Response.json(openLibrary),
      }),
    });
    expect(outcome.status).toBe("found");
    if (outcome.status !== "found") return;
    expect(outcome.result).toMatchObject({
      isbn: "9780141439518",
      authors: ["Jane Austen"],
      pageCount: 400,
      publisher: "Penguin Books",
    });
    expect(outcome.result.covers).toHaveLength(1);
  });

  it("still finds the book in Open Library when Google fails", async () => {
    const outcome = await lookupIsbn("9780141439518", {
      googleKey: "k",
      fetchImpl: fake({
        throwGoogle: true,
        openLibrary: Response.json(openLibrary),
      }),
    });
    expect(outcome.status).toBe("found");
  });

  it("says not found when every provider answers with nothing", async () => {
    expect(
      await lookupIsbn("9780141439518", {
        googleKey: "k",
        fetchImpl: fake({}),
      }),
    ).toEqual({ status: "not_found" });
  });

  it("says unavailable, not not-found, when a provider failed and nothing was found", async () => {
    expect(
      await lookupIsbn("9780141439518", {
        googleKey: "k",
        fetchImpl: fake({ throwGoogle: true }),
      }),
    ).toEqual({ status: "unavailable" });
  });

  it("does not ask Google without a key", async () => {
    let askedGoogle = false;
    const fetchImpl = (async (input: RequestInfo | URL) => {
      if (String(input).includes("googleapis.com")) askedGoogle = true;
      return Response.json(openLibrary);
    }) as typeof fetch;
    await lookupIsbn("9780141439518", { fetchImpl });
    expect(askedGoogle).toBe(false);
  });
});
