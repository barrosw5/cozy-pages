import addonA11y from "@storybook/addon-a11y";
import { definePreview } from "@storybook/nextjs-vite";
import { NextIntlClientProvider } from "next-intl";
import { useLayoutEffect, type ReactNode } from "react";
import { routing } from "../src/i18n/routing";
import en from "../src/i18n/messages/en.json";
import pt from "../src/i18n/messages/pt.json";
import { applyTheme, themeSchema, type Theme } from "../src/lib/theme";
import "../src/app/globals.css";

const messages = { en, pt };

/**
 * Shows the theme picked in the toolbar. It is the parent of the story, so
 * its layout effect runs after the story's own and the toolbar wins.
 */
function ThemeFrame({
  theme,
  children,
}: {
  theme: Theme;
  children: ReactNode;
}) {
  useLayoutEffect(() => applyTheme(theme), [theme]);
  return children;
}

export default definePreview({
  addons: [addonA11y()],
  // The language is picked in the toolbar. Stories never pin it.
  initialGlobals: { locale: routing.defaultLocale, theme: "system" },
  globalTypes: {
    locale: {
      description: "Language",
      toolbar: {
        icon: "globe",
        items: routing.locales.map((value) => ({ value, title: value })),
        dynamicTitle: true,
      },
    },
    theme: {
      description: "Theme",
      toolbar: {
        icon: "circlehollow",
        items: themeSchema.options.map((value) => ({ value, title: value })),
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const locale = (
        context.globals.locale === "en" ? "en" : "pt"
      ) satisfies keyof typeof messages;
      const theme = themeSchema.catch("system").parse(context.globals.theme);
      return (
        <ThemeFrame theme={theme}>
          <NextIntlClientProvider locale={locale} messages={messages[locale]}>
            <Story />
          </NextIntlClientProvider>
        </ThemeFrame>
      );
    },
  ],
  parameters: {
    // The app uses the App Router, so components can call useRouter and friends.
    nextjs: { appDirectory: true },
    // A contrast (or other a11y) violation fails the story, in both themes.
    a11y: { test: "error" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
