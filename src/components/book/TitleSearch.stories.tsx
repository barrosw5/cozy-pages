import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { TitleSearch } from "./TitleSearch";

const results = [
  {
    isbn: "9780141439518",
    title: "Pride and Prejudice",
    authors: ["Jane Austen"],
    publishedYear: 1813,
    covers: [],
  },
  {
    isbn: "",
    title: "Pride and Prejudice and Zombies",
    authors: ["Seth Grahame-Smith"],
    covers: [],
  },
];

/** A fake server that answers every search the same way. */
const server = (status: number, body: unknown = {}) =>
  (async () => ({
    ok: status < 300,
    status,
    json: async () => body,
  })) as unknown as typeof fetch;

const meta = preview.meta({
  title: "Book/TitleSearch",
  component: TitleSearch,
  args: {
    onChoose: fn(),
    onWishlist: fn(() => "added" as const),
    deps: {
      getToken: async () => "token",
      fetchImpl: server(200, { results }),
    },
  },
});

const box = (canvas: { getByRole: (r: string, o?: object) => HTMLElement }) =>
  canvas.getByRole("searchbox", { name: /Título ou autor|Title or author/ });
const send = (canvas: { getByRole: (r: string, o?: object) => HTMLElement }) =>
  canvas.getByRole("button", { name: /^(Procurar|Search)$/ });

/** Before any search: the box and the button, no results. */
export const Idle = meta.story({
  play: async ({ canvas }) => {
    await expect(box(canvas)).toBeVisible();
    await expect(canvas.queryByRole("list")).toBeNull();
  },
});

/** Searching shows the books to choose from, each with its two buttons. */
export const WithResults = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.type(box(canvas), "pride");
    await userEvent.click(send(canvas));
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem")).toHaveLength(2),
    );
    await expect(
      canvas.getByRole("button", {
        name: /Escolher Pride and Prejudice$|Choose Pride and Prejudice$/,
      }),
    ).toBeVisible();
  },
});

/** Choosing a book hands it to the page. */
export const ChoosesABook = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.type(box(canvas), "pride");
    await userEvent.click(send(canvas));
    await userEvent.click(
      await canvas.findByRole("button", {
        name: /Escolher Pride and Prejudice$|Choose Pride and Prejudice$/,
      }),
    );
    await expect(args.onChoose).toHaveBeenCalledWith(results[0]);
  },
});

/** A book can go straight to the wishlist, and it says so. */
export const AddsToTheWishlist = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.type(box(canvas), "pride");
    await userEvent.click(send(canvas));
    const [first] = await canvas.findAllByRole("button", {
      name: /lista de desejos|wishlist/i,
    });
    await userEvent.click(first!);
    await expect(args.onWishlist).toHaveBeenCalledTimes(1);
    await expect(
      canvas.getByText(/está na tua lista de desejos|is on your wishlist/),
    ).toBeVisible();
  },
});

/** Nothing matches. */
export const NoResults = meta.story({
  tags: ["!dev"],
  args: {
    deps: {
      getToken: async () => "token",
      fetchImpl: server(200, { results: [] }),
    },
  },
  play: async ({ canvas }) => {
    await userEvent.type(box(canvas), "zzzz");
    await userEvent.click(send(canvas));
    await expect(
      await canvas.findByText(/Não encontrei|No books found/),
    ).toBeVisible();
  },
});

/** The book services are down. */
export const Unavailable = meta.story({
  tags: ["!dev"],
  args: {
    deps: { getToken: async () => "token", fetchImpl: server(502) },
  },
  play: async ({ canvas }) => {
    await userEvent.type(box(canvas), "pride");
    await userEvent.click(send(canvas));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      /serviços de livros|book services/,
    );
  },
});

/** No internet. */
export const Offline = meta.story({
  tags: ["!dev"],
  args: {
    deps: {
      getToken: async () => "token",
      fetchImpl: (async () => {
        throw new TypeError("offline");
      }) as unknown as typeof fetch,
    },
  },
  play: async ({ canvas }) => {
    await userEvent.type(box(canvas), "pride");
    await userEvent.click(send(canvas));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      /sem internet|offline/i,
    );
  },
});

/** A single letter is not searched. */
export const TooShort = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.type(box(canvas), "p");
    await userEvent.click(send(canvas));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      /duas letras|two letters/,
    );
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });
