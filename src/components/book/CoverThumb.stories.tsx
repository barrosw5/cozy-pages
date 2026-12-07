import { expect, fireEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { CoverThumb } from "./CoverThumb";

const meta = preview.meta({
  title: "Book/CoverThumb",
  component: CoverThumb,
  args: { url: "/sample-covers/1.svg", className: "h-16 w-11" },
});

/** The picture is asked for lazily (only when it is about to be seen) and without blocking the page. */
export const Loads = meta.story({
  play: async ({ canvasElement }) => {
    const image = canvasElement.querySelector("img")!;
    await expect(image).toHaveAttribute("loading", "lazy");
    await expect(image).toHaveAttribute("decoding", "async");
    await expect(image).toHaveAttribute("src", "/sample-covers/1.svg");
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Regression: a cover that cannot be loaded leaves a plain block, not a broken image (covers from the book sites fail now and then). The failure is sent by hand: whether a browser reports it in time is not something a test can rely on. */
export const ShowsABlockWhenItFails = meta.story({
  args: { url: "/does-not-exist.jpg" },
  play: async ({ canvasElement }) => {
    fireEvent.error(canvasElement.querySelector("img")!);
    await expect(canvasElement.querySelector("img")).toBeNull();
    await expect(
      canvasElement.querySelector("span[aria-hidden]"),
    ).not.toBeNull();
  },
});

/** A smaller picture was asked for; when it fails, the original address is tried once, and only after that the plain block. */
export const FallsBackToTheOriginal = meta.story({
  args: {
    url: "https://covers.openlibrary.org/b/id/1-L.jpg",
  },
  play: async ({ canvasElement }) => {
    const first = canvasElement.querySelector("img")!;
    await expect(first).toHaveAttribute(
      "src",
      "https://covers.openlibrary.org/b/id/1-M.jpg",
    );
    fireEvent.error(first);
    const second = canvasElement.querySelector("img")!;
    await expect(second).toHaveAttribute(
      "src",
      "https://covers.openlibrary.org/b/id/1-L.jpg",
    );
    fireEvent.error(second);
    await expect(canvasElement.querySelector("img")).toBeNull();
  },
});
