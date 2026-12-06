import { defineMain } from "@storybook/nextjs-vite/node";
import tailwindcss from "@tailwindcss/vite";

export default defineMain({
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-vitest", "@storybook/addon-a11y"],
  framework: "@storybook/nextjs-vite",
  // The sample covers are for stories only, so they stay out of the app's public folder.
  staticDirs: [
    "../public",
    { from: "../src/components/fixtures/covers", to: "/sample-covers" },
  ],
  core: { disableTelemetry: true },
  // Next uses Tailwind through Turbopack; Storybook (Vite) needs the Vite plugin.
  viteFinal: (config) => {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    return config;
  },
});
