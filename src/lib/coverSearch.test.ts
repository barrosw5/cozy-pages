import { describe, expect, it, vi } from "vitest";
import {
  GIVE_UP_AFTER,
  runCoverSearch,
  type CoverJob,
  type CoverSearchState,
} from "./coverSearch";
import type { LookupAnswer } from "./lookupClient";

const jobs: CoverJob[] = [
  { id: "a", title: "A" },
  { id: "b", title: "B", author: "Ana" },
  { id: "c", title: "C" },
];
const found = (url: string): LookupAnswer => ({
  status: "found",
  result: {
    isbn: "",
    title: "x",
    authors: [],
    covers: [{ source: "openlibrary", url }],
  },
});

/** Runs the search with fake services and collects what it did. */
async function run(
  answers: (LookupAnswer | null)[],
  options: { stopAfter?: number } = {},
) {
  const states: CoverSearchState[] = [];
  const applied: [string, object][] = [];
  const sleep = vi.fn(async () => {});
  let asked = 0;
  await runCoverSearch(
    jobs,
    {
      search: async () =>
        asked < answers.length
          ? answers[asked++]!
          : (asked++, { status: "not_found" }),
      apply: (id, patch) => applied.push([id, patch]),
      colorFor: async () => "#aabbcc",
      sleep,
      shouldStop: () =>
        options.stopAfter !== undefined && asked >= options.stopAfter,
      onProgress: (s) => states.push(s),
    },
    1100,
  );
  return { states, applied, sleep, asked, last: states.at(-1)! };
}

describe("runCoverSearch", () => {
  it("gives each book with a match its cover and its spine colour, and says how many it found", async () => {
    const { applied, last } = await run([
      found("https://covers/a.jpg"),
      { status: "not_found" },
      found("https://covers/c.jpg"),
    ]);
    expect(applied).toEqual([
      ["a", { coverUrl: "https://covers/a.jpg" }],
      ["a", { spineColor: "#aabbcc" }],
      ["c", { coverUrl: "https://covers/c.jpg" }],
      ["c", { spineColor: "#aabbcc" }],
    ]);
    expect(last).toEqual({ status: "finished", done: 3, total: 3, found: 2 });
  });

  it("pauses between requests, but not after the last one", async () => {
    const { sleep } = await run([]);
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(1100);
  });

  it("stops by itself when she is offline, keeping what it found", async () => {
    const { last, asked, applied } = await run([
      found("https://covers/a.jpg"),
      { status: "offline" },
    ]);
    expect(last).toEqual({
      status: "stopped",
      reason: "offline",
      done: 1,
      total: 3,
      found: 1,
    });
    expect(asked).toBe(2);
    expect(applied).toHaveLength(2);
  });

  it("stops when nobody is signed in", async () => {
    const { last } = await run([null]);
    expect(last).toMatchObject({ status: "stopped", reason: "unauthorized" });
  });

  it("gives up after several answers in a row that the services are down", async () => {
    const down: LookupAnswer = { status: "unavailable" };
    const many = Array.from({ length: GIVE_UP_AFTER }, () => down);
    const { last, asked } = await run(many);
    expect(last).toMatchObject({ status: "stopped", reason: "unavailable" });
    expect(asked).toBe(GIVE_UP_AFTER);
  });

  it("keeps going when a failure is followed by an answer", async () => {
    const { last } = await run([
      { status: "unavailable" },
      { status: "unavailable" },
      { status: "not_found" },
    ]);
    expect(last.status).toBe("finished");
  });

  it("stops when asked, without touching the books after that", async () => {
    const { last, asked } = await run([found("https://covers/a.jpg")], {
      stopAfter: 1,
    });
    expect(last).toMatchObject({ status: "stopped", reason: "cancelled" });
    expect(asked).toBe(1);
  });
});

describe("runCoverSearch tells how sure a cover is", () => {
  it("hands the match to apply, so a close one can be left for her to confirm", async () => {
    const seen: (string | undefined)[] = [];
    await runCoverSearch(
      [{ id: "a", title: "A" }],
      {
        search: async () => ({
          status: "found",
          match: "close",
          result: {
            isbn: "",
            title: "A",
            authors: [],
            covers: [{ source: "openlibrary", url: "https://c/a.jpg" }],
          },
        }),
        apply: (_id, patch, match) => {
          if (patch.coverUrl) seen.push(match);
        },
        colorFor: async () => null,
        sleep: async () => {},
        shouldStop: () => false,
        onProgress: () => {},
      },
      0,
    );
    expect(seen).toEqual(["close"]);
  });
});
