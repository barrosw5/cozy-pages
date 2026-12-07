import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { readBooks } from "../fixtures/books";
import { readingsOf } from "@/lib/stats";
import { ReadingCalendar } from "./ReadingCalendar";

const meta = preview.meta({
  title: "Stats/ReadingCalendar",
  component: ReadingCalendar,
  args: { readings: readingsOf(readBooks) },
});

/** It opens on the month of her last finished book (May 2026), with a tick on the day she finished it. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(/2026/);
    await expect(
      canvas.getAllByLabelText(/Acabaste|You finished/),
    ).toHaveLength(1);
  },
});

/** The arrows go to the month before and after. */
export const MovesBetweenMonths = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Mês anterior|Previous month/ }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /Mês anterior|Previous month/ }),
    );
    // Two months before May is March: two books were finished in it (the 10th and the 30th).
    await expect(
      canvas.getAllByLabelText(/Acabaste|You finished/),
    ).toHaveLength(2);
    await userEvent.click(
      canvas.getByRole("button", { name: /Mês seguinte|Next month/ }),
    );
    await expect(
      canvas.queryAllByLabelText(/Acabaste|You finished/),
    ).toHaveLength(0);
  },
});

/** Regression: going back past January goes to December of the year before. */
export const CrossesTheYear = meta.story({
  tags: ["!dev"],
  args: {
    readings: readingsOf([{ ...readBooks[0]!, finishedAt: "2026-01-05" }]),
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Mês anterior|Previous month/ }),
    );
    await expect(canvas.getByRole("status")).toHaveTextContent(/2025/);
  },
});

/** No readings: it shows the current month with no ticks. */
export const Empty = meta.story({
  args: { readings: [] },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryAllByLabelText(/Acabaste|You finished/),
    ).toHaveLength(0);
  },
});
