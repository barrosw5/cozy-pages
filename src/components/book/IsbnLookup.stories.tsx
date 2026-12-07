import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { IsbnLookup } from "./IsbnLookup";

const book = {
  isbn: "9780141439518",
  title: "Pride and Prejudice",
  authors: ["Jane Austen"],
  covers: [
    { source: "google", url: "https://example.test/cover-1.jpg" },
    { source: "openlibrary", url: "https://example.test/cover-2.jpg" },
  ],
};

const meta = preview.meta({
  title: "Book/IsbnLookup",
  component: IsbnLookup,
  args: {
    onFound: fn(),
    onPickCover: fn(),
    deps: { getToken: async () => "token" },
  },
});

const field = (canvas: { getByRole: (r: string, o?: object) => HTMLElement }) =>
  canvas.getByRole("textbox", { name: /ISBN para procurar|ISBN to look up/ });
const search = (canvas: {
  getByRole: (r: string, o?: object) => HTMLElement;
}) => canvas.getByRole("button", { name: /Procurar|Look up/ });

/** Before any lookup: the ISBN field, "Look up" and "Scan the barcode". */
export const Idle = meta.story({
  play: async ({ canvas }) => {
    await expect(field(canvas)).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Ler o código|Scan the barcode/ }),
    ).toBeVisible();
  },
});

/** A mistyped ISBN is refused here, with no call to the server. */
export const InvalidIsbn = meta.story({
  tags: ["!dev"],
  args: {
    deps: {
      getToken: async () => "token",
      fetchImpl: fn() as unknown as typeof fetch,
    },
  },
  play: async ({ canvas, args }) => {
    await userEvent.type(field(canvas), "9780141439519");
    await userEvent.click(search(canvas));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      /não é válido|not a valid ISBN/,
    );
    await expect(args.deps?.fetchImpl).not.toHaveBeenCalled();
  },
});

/** A found book is reported to the page, and its covers can be chosen. */
export const FindsABook = meta.story({
  tags: ["!dev"],
  args: {
    deps: {
      getToken: async () => "token",
      fetchImpl: (async () => Response.json({ result: book })) as typeof fetch,
    },
  },
  play: async ({ canvas, args }) => {
    await userEvent.type(field(canvas), "978-0-14-143951-8");
    await userEvent.click(search(canvas));
    await waitFor(() =>
      expect(args.onFound).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Pride and Prejudice" }),
      ),
    );
    await expect(canvas.getByText(/Encontrado|Found/)).toBeVisible();
    const covers = canvas.getAllByRole("radio");
    await expect(covers).toHaveLength(2);
    await userEvent.click(covers[1]!);
    await expect(args.onPickCover).toHaveBeenCalledWith(
      "https://example.test/cover-2.jpg",
    );
  },
});

/** An ISBN no provider knows says so, and leaves the form for by-hand entry. */
export const NotFound = meta.story({
  tags: ["!dev"],
  args: {
    deps: {
      getToken: async () => "token",
      fetchImpl: (async () =>
        Response.json({ error: "not_found" }, { status: 404 })) as typeof fetch,
    },
  },
  play: async ({ canvas, args }) => {
    await userEvent.type(field(canvas), "9780141439518");
    await userEvent.click(search(canvas));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      /Não encontrei|No book found/,
    );
    await expect(args.onFound).not.toHaveBeenCalled();
  },
});

/** Without internet it says so. */
export const Offline = meta.story({
  tags: ["!dev"],
  args: {
    deps: {
      getToken: async () => "token",
      fetchImpl: (async () => {
        throw new TypeError("Failed to fetch");
      }) as typeof fetch,
    },
  },
  play: async ({ canvas }) => {
    await userEvent.type(field(canvas), "9780141439518");
    await userEvent.click(search(canvas));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      /sem ligação|offline/,
    );
  },
});

/** Without a session it asks to sign in again. */
export const SignedOut = meta.story({
  tags: ["!dev"],
  args: { deps: { getToken: async () => null } },
  play: async ({ canvas }) => {
    await userEvent.type(field(canvas), "9780141439518");
    await userEvent.click(search(canvas));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      /sessão terminou|session ended/,
    );
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  play: async ({ canvas }) => {
    await expect(field(canvas)).toBeVisible();
  },
});
