import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { routing } from "@/i18n/routing";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import en from "@/i18n/messages/en.json";
import pt from "@/i18n/messages/pt.json";
import { ThemeSwitch } from "./ThemeSwitch";

const labels = { en, pt }[routing.defaultLocale].Theme;

const meta = preview.meta({
  title: "Shared/ThemeSwitch",
  component: ThemeSwitch,
});

/** Nothing remembered yet: "system" is selected. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup")).toBeVisible();
    await expect(canvas.getAllByRole("radio")).toHaveLength(3);
  },
});

/** The dark theme. */
export const Dark = meta.story({
  globals: { theme: "dark" },
  play: async ({ canvas }) => {
    await expect(document.documentElement).toHaveAttribute(
      "data-theme",
      "dark",
    );
    await expect(canvas.getByRole("radiogroup")).toBeVisible();
  },
});

/** Choosing dark changes the page, is remembered, and "system" undoes it. */
export const ChoosesDark = meta.story({
  tags: ["!dev"],
  beforeEach: () => () => {
    localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.removeAttribute("data-theme");
  },
  play: async ({ canvas }) => {
    const system = canvas.getByRole("radio", { name: labels.system });
    const light = canvas.getByRole("radio", { name: labels.light });
    const dark = canvas.getByRole("radio", { name: labels.dark });

    await userEvent.click(dark);
    await expect(dark).toBeChecked();
    await expect(document.documentElement).toHaveAttribute(
      "data-theme",
      "dark",
    );
    await expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    await userEvent.click(light);
    await expect(document.documentElement).toHaveAttribute(
      "data-theme",
      "light",
    );

    await userEvent.click(system);
    await expect(document.documentElement).not.toHaveAttribute("data-theme");
  },
});
