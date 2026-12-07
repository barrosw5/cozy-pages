import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { CoverFinderDialog } from "./CoverFinderDialog";

const covers = [
  { source: "openlibrary", url: "https://example.test/c1.jpg" },
  { source: "google", url: "https://example.test/c2.jpg" },
];

/** A fake server: each address answers with its own status and body (an address with no answer is 404). */
const server = (routes: Record<string, { status: number; body?: unknown }>) =>
  (async (input: RequestInfo | URL) => {
    const key = Object.keys(routes).find((k) => String(input).startsWith(k));
    const route = key ? routes[key]! : { status: 404 };
    return {
      ok: route.status < 300,
      status: route.status,
      json: async () => route.body ?? {},
    } as Response;
  }) as unknown as typeof fetch;

const meta = preview.meta({
  title: "Book/CoverFinderDialog",
  component: CoverFinderDialog,
  parameters: { layout: "fullscreen" },
  args: {
    book: {
      isbn: "9780141439518",
      title: "Pride and Prejudice",
      author: "Jane Austen",
    },
    onPick: fn(),
    onClose: fn(),
    deps: {
      getToken: async () => "token",
      fetchImpl: server({
        "/api/books/lookup": {
          status: 200,
          body: {
            result: {
              isbn: "9780141439518",
              title: "Pride and Prejudice",
              authors: ["Jane Austen"],
              covers,
            },
          },
        },
      }),
    },
  },
});

const dialog = (el: HTMLElement) => within(el.querySelector("dialog")!);

/** The covers of the book, to choose from. */
export const Found = meta.story({
  play: async ({ canvasElement }) => {
    const list = await dialog(canvasElement).findByRole("list", {
      name: /Capas encontradas|Covers found/,
    });
    await expect(within(list).getAllByRole("button")).toHaveLength(2);
  },
});

/** Choosing a cover hands its address to the form, and only that. */
export const Picks = meta.story({
  tags: ["!dev"],
  play: async ({ canvasElement, args }) => {
    const first = (
      await dialog(canvasElement).findAllByRole("button", {
        name: /Capa 1|Cover 1/,
      })
    )[0]!;
    await userEvent.click(first);
    await expect(args.onPick).toHaveBeenCalledWith(
      "https://example.test/c1.jpg",
    );
  },
});

/** Nothing found. */
export const None = meta.story({
  args: {
    deps: {
      getToken: async () => "token",
      fetchImpl: server({
        "/api/books/find": { status: 200, body: { results: [] } },
      }),
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await dialog(canvasElement).findByRole("alert"),
    ).toHaveTextContent(/Não encontrei|No cover found/);
  },
});

/** The services are down. */
export const Unavailable = meta.story({
  args: {
    deps: {
      getToken: async () => "token",
      fetchImpl: server({
        "/api/books/lookup": { status: 502 },
        "/api/books/find": { status: 502 },
      }),
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await dialog(canvasElement).findByRole("alert"),
    ).toHaveTextContent(/serviços de capas|cover services/);
  },
});

/** No internet. */
export const Offline = meta.story({
  args: {
    deps: {
      getToken: async () => "token",
      fetchImpl: (async () => {
        throw new TypeError("offline");
      }) as unknown as typeof fetch,
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await dialog(canvasElement).findByRole("alert"),
    ).toHaveTextContent(/sem internet|offline/i);
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
