import { expect, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { CoverThumb } from "./CoverThumb";

const meta = preview.meta({
  title: "Book/CoverThumb",
  component: CoverThumb,
  args: { url: "/sample-covers/1.svg", className: "h-16 w-11" },
});

/** A cover that loads. */
export const Loads = meta.story({
  play: async ({ canvasElement }) => {
    const image = canvasElement.querySelector("img")!;
    await waitFor(() =>
      expect(image.complete && image.naturalWidth).toBeGreaterThan(0),
    );
    await expect(image).toHaveAttribute("loading", "lazy");
  },
});

/** At night. */
export const Night = meta.story({ globals: { time: "night" } });

/** Regression: a cover that cannot be loaded leaves a plain block, not a broken image (covers from the book sites fail now and then). */
export const ShowsABlockWhenItFails = meta.story({
  args: { url: "/does-not-exist.jpg" },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector("img")).toBeNull());
    await expect(
      canvasElement.querySelector("span[aria-hidden]"),
    ).not.toBeNull();
  },
});

/** The original address is tried when the smaller picture is not there. */
export const FallsBackToTheOriginal = meta.story({
  // The medium size does not exist here, the large one does.
  args: {
    url: "/sample-covers/1.svg?x=https://covers.openlibrary.org/b/id/1-L.jpg",
  },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector("img")).not.toBeNull(),
    );
  },
});
