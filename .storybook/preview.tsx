import addonA11y from "@storybook/addon-a11y";
import { definePreview } from "@storybook/nextjs-vite";
import { NextIntlClientProvider } from "next-intl";
import { routing } from "../src/i18n/routing";
import en from "../src/i18n/messages/en.json";
import pt from "../src/i18n/messages/pt.json";
import "../src/app/globals.css";

const messages = { en, pt };

export default definePreview({
  addons: [addonA11y()],
  // The language is picked in the toolbar. Stories never pin it.
  initialGlobals: { locale: routing.defaultLocale },
  globalTypes: {
    locale: {
      description: "Language",
      toolbar: {
        icon: "globe",
        items: routing.locales.map((value) => ({ value, title: value })),
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const locale = (
        context.globals.locale === "en" ? "en" : "pt"
      ) satisfies keyof typeof messages;
      return (
        <NextIntlClientProvider locale={locale} messages={messages[locale]}>
          <Story />
        </NextIntlClientProvider>
      );
    },
  ],
  parameters: {
    // The app uses the App Router, so components can call useRouter and friends.
    nextjs: { appDirectory: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
