import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DateField } from "./DateField";

/** Holds the value, as the form does. */
function Holder({ initial, error }: { initial: string; error?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <DateField
        label="Started reading"
        value={value}
        error={error}
        onChange={setValue}
      />
      <output aria-label="value">{value}</output>
    </>
  );
}

const meta = preview.meta({
  title: "Book/DateField",
  component: Holder,
  args: { initial: "" },
});

/** The button of one of the three choices (its name starts with what it is for). */
const pick = (
  canvas: { getByRole: (r: string, o?: object) => HTMLElement },
  name: RegExp,
) => canvas.getByRole("button", { name });

/** Opens one of the choices and picks an option by its text. */
async function choose(
  canvas: Parameters<typeof pick>[0] & {
    findByRole: (r: string, o?: object) => Promise<HTMLElement>;
  },
  name: RegExp,
  option: string,
) {
  await userEvent.click(pick(canvas, name));
  await userEvent.click(
    await canvas.findByRole("option", { name: new RegExp(`^${option}$`, "i") }),
  );
}

/** No date: three choices, day, month and year in that order. */
export const Empty = meta.story({
  play: async ({ canvas }) => {
    for (const name of [/^(Dia|Day):/, /^(Mês|Month):/, /^(Ano|Year):/])
      await expect(pick(canvas, name)).toHaveTextContent("—");
  },
});

/** A date that is set. */
export const Filled = meta.story({
  args: { initial: "2026-02-10" },
  play: async ({ canvas }) => {
    await expect(pick(canvas, /^(Dia|Day):/)).toHaveTextContent("10");
    await expect(pick(canvas, /^(Mês|Month):/)).toHaveTextContent(
      /fevereiro|February/,
    );
    await expect(pick(canvas, /^(Ano|Year):/)).toHaveTextContent("2026");
  },
});

/** Only the year: a whole date, for when she does not remember the month or the day. */
export const YearOnly = meta.story({
  args: { initial: "2026" },
  play: async ({ canvas }) => {
    await expect(pick(canvas, /^(Ano|Year):/)).toHaveTextContent("2026");
    await expect(pick(canvas, /^(Mês|Month):/)).toHaveTextContent("—");
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
});

/** The month and the year, with no day. */
export const MonthAndYear = meta.story({
  args: { initial: "2026-03" },
  play: async ({ canvas }) => {
    await expect(pick(canvas, /^(Mês|Month):/)).toHaveTextContent(
      /março|March/,
    );
    await expect(pick(canvas, /^(Dia|Day):/)).toHaveTextContent("—");
  },
});

/** A day with no month: it shows what is missing, and says so. */
export const Incomplete = meta.story({
  args: { initial: "2026--07", error: "Choose at least the year." },
  play: async ({ canvas }) => {
    await expect(pick(canvas, /^(Mês|Month):/)).toHaveTextContent("—");
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { initial: "2026-02-10" },
});

/** The three choices build the date, and the day follows the month: 31 January becomes 28 February. */
export const BuildsTheDate = meta.story({
  tags: ["!dev"],
  play: async ({ canvas }) => {
    await choose(canvas, /^(Ano|Year):/, "2026");
    await expect(canvas.getByLabelText("value")).toHaveTextContent(/^2026$/);
    await choose(canvas, /^(Mês|Month):/, "(janeiro|january)");
    await choose(canvas, /^(Dia|Day):/, "31");
    await expect(canvas.getByLabelText("value")).toHaveTextContent(
      "2026-01-31",
    );
    await choose(canvas, /^(Mês|Month):/, "(fevereiro|february)");
    await expect(canvas.getByLabelText("value")).toHaveTextContent(
      "2026-02-28",
    );
  },
});
