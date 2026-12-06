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
  // O idioma escolhe-se na barra de ferramentas. As stories nunca o fixam.
  initialGlobals: { locale: routing.defaultLocale },
  globalTypes: {
    locale: {
      description: "Idioma",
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
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
