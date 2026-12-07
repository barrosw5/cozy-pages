import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ReadingHistory } from "./ReadingHistory";

const meta = preview.meta({
  title: "Book/ReadingHistory",
  component: ReadingHistory,
  args: { book: { status: "read" }, onReread: fn() },
});

/** A finished book that was never read twice: only the button to read it again. */
export const Finished = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Ler outra vez|Read it again/ }),
    ).toBeEnabled();
  },
});

/** A book read before: the earlier readings, with their dates, rating and review. */
export const WithEarlierReadings = meta.story({
  args: {
    book: {
      status: "read",
      previousReadings: [
        {
          startedAt: "2020-01-01",
          finishedAt: "2020-02-10",
          rating: 4,
          review: "Slow start.",
        },
        { finishedAt: "2023-06-30" },
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
    await expect(canvas.getByText("Slow start.")).toBeVisible();
  },
});

/** A book being read again: the history shows, but it cannot be read again before it is finished. */
export const ReadingAgain = meta.story({
  args: {
    book: {
      status: "reading",
      previousReadings: [{ finishedAt: "2020-02-10" }],
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

/** A book with nothing to say about readings shows nothing. */
export const Nothing = meta.story({
  args: { book: { status: "owned" } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toBeEmptyDOMElement();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: {
    book: {
      status: "read",
      previousReadings: [{ finishedAt: "2020-02-10", rating: 5 }],
    },
  },
});

/** The button asks to read the book again. */
export const Rereads = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Ler outra vez|Read it again/ }),
    );
    await expect(args.onReread).toHaveBeenCalledTimes(1);
  },
});
