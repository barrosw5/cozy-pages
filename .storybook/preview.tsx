import addonA11y from "@storybook/addon-a11y";
import { definePreview } from "@storybook/nextjs-vite";
import { NextIntlClientProvider } from "next-intl";
import { routing } from "../src/i18n/routing";
import en from "../src/i18n/messages/en.json";
import pt from "../src/i18n/messages/pt.json";
import { SkyProvider } from "../src/hooks/useSky";

/** The times of day the toolbar offers, in minutes since midnight (`auto` follows the clock). */
const TIMES = {
  day: 12 * 60,
  // Just either side of the moment the page flips between dark and light text.
  dawn: 6 * 60 + 20,
  dusk: 17 * 60 + 35,
  night: 0,
} as const;
import "../src/app/globals.css";

const messages = { en, pt };

export default definePreview({
  addons: [addonA11y()],
  // The language is picked in the toolbar. Stories never pin it.
  initialGlobals: { locale: routing.defaultLocale, time: "day" },
  globalTypes: {
    locale: {
      description: "Language",
      toolbar: {
        icon: "globe",
        items: routing.locales.map((value) => ({ value, title: value })),
        dynamicTitle: true,
      },
    },
    time: {
      description: "Time of day",
      toolbar: {
        icon: "timer",
        items: [...Object.keys(TIMES), "auto"].map((value) => ({
          value,
          title: value,
        })),
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const locale = (
        context.globals.locale === "en" ? "en" : "pt"
      ) satisfies keyof typeof messages;
      const time = context.globals.time;
      const fixedMinutes =
        time === "auto"
          ? undefined
          : (TIMES[time as keyof typeof TIMES] ?? TIMES.day);
      return (
        <SkyProvider fixedMinutes={fixedMinutes}>
          <NextIntlClientProvider locale={locale} messages={messages[locale]}>
            <Story />
          </NextIntlClientProvider>
        </SkyProvider>
      );
    },
  ],
  parameters: {
    // The app uses the App Router, so components can call useRouter and friends.
    nextjs: { appDirectory: true },
    // A contrast (or other a11y) violation fails the story, by day and by night.
    a11y: { test: "error" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
