import type { MetadataRoute } from "next";

/**
 * The web app manifest: what makes Cozypages installable on the home screen,
 * with its own icon and no browser bars. See `docs/API.md`.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cozypages",
    short_name: "Cozypages",
    description:
      "A cozy personal book library that works offline. / Uma biblioteca pessoal de livros que funciona sem internet.",
    // The library opens straight away; someone who is not signed in is sent to the login.
    start_url: "/library",
    scope: "/",
    display: "standalone",
    background_color: "#f6f0e4",
    theme_color: "#f6f0e4",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
