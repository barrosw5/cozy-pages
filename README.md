# Cozypages

![Status](https://img.shields.io/badge/Status-In%20development-orange)
![Web](https://img.shields.io/badge/Web-PWA-5A0FC8?logo=pwa&logoColor=white)
![UI](https://img.shields.io/badge/UI-Next.js%20%2B%20React-000000?logo=nextdotjs&logoColor=white)
![Language](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)
![Style](https://img.shields.io/badge/Style-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Data](https://img.shields.io/badge/Data-Firebase-FFCA28?logo=firebase&logoColor=black)
![Hosting](https://img.shields.io/badge/Hosting-Vercel-000000?logo=vercel&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-Vitest%20%2B%20Storybook-6E9F18?logo=vitest&logoColor=white)
![Mode](https://img.shields.io/badge/Mode-Offline--first-444)

**English** · [Português](README.pt.md)

A personal book library that works on your phone and your computer, even without Internet. Add a book by typing its ISBN or by scanning the barcode, keep your wishlist, and see what you have read.

## Why

A spreadsheet works until you are in a bookshop and cannot remember if you already own that book. Cozypages keeps the whole library with you, opens offline, and fills in the title, author and cover from the ISBN.

It started as a throwaway prototype that proved the idea on a real phone: sign-in, saving, the barcode scanner, the ISBN lookup and importing a spreadsheet all worked. This is the proper rebuild, built one small step at a time: see the [roadmap](ROADMAP.md).

## What it will do

- **Add books fast**: type the ISBN or scan the barcode, and the title, author, publisher and cover are filled in.
- **A library that is yours**: statuses (wishlist, owned, reading, read), search, filters, ratings, reviews and notes.
- **Works offline**: open it, browse the library and edit books with no Internet. Changes sync when you are back online.
- **Wishlist you can share**: send a link and a friend sees it without an account.
- **Import and backup**: bring your Excel or CSV in, and export everything whenever you want.
- **Two languages**: English and European Portuguese.
- **Installable**: add it to your home screen and use it like an app.

## For developers

- **Stack:** Next.js (App Router) + React + TypeScript in `strict` mode, Tailwind CSS, Firebase (Auth and Firestore), hosted on Vercel.
- **Why Firebase and not Supabase:** the one thing the app must do well is work offline in a bookshop, and Firestore does that with a few lines of config (local cache, queued writes, several tabs, sync on reconnect). With Supabase it would be a whole extra project. The weak points (no full-text search, no joins) barely matter for one person's library, and the repository layer keeps a later switch to weeks of work, not a rewrite.
- **Why Vercel for the app:** route handlers give us server code for free, so the Google Books key stays on the server and book lookups and cover pictures can go through our own endpoints. Firebase only provides Auth and Firestore.
- **Layers:** `page.tsx` → component → hook → `src/lib/`. A page is an empty shell that only assembles components. A component shows data and sends events, and calls its own hook for state and logic. `src/lib/` knows nothing about React and is the only place that touches Firestore.
- **Validated data:** everything that comes from outside (Google, CSV, Firestore) is parsed with `zod`.
- **Bilingual from the start:** `next-intl` with `/pt` and `/en` routes. No text is written inside components, and a test fails if the two message files do not have the same keys.
- **Tests and stories:** every component has a Storybook story per state, and each story also runs as a test in a real browser. The pure logic has unit tests, and the flows a person sees have end-to-end tests with Playwright against the Firebase emulators (`e2e/`). See `docs/SECURITY.md` for the rules and the steps in the Google Cloud console.
- **Secrets:** keys live in `.env.local` and in Vercel, never in Git. The Google Books key is server-only.

```
src/
├── app/            # routes (page.tsx files are empty shells) and api/
├── components/     # one folder per feature, plus layout/, shared/ and ui/
├── hooks/
├── i18n/           # routing and the pt/en messages
└── lib/            # rules, types, repository, external sources (no React)
```

## Getting started

**Requirements**

- [Node.js](https://nodejs.org) 26 and [pnpm](https://pnpm.io) (the exact versions are pinned in `.node-version` and `package.json`)
- A Firebase project, plus the [Firebase CLI](https://firebase.google.com/docs/cli) and a JDK for the emulators (from the Firebase step of the roadmap)

**Steps**

```powershell
git clone https://github.com/barrosw5/cozy-pages.git
cd cozy-pages
pnpm install
copy .env.example .env.local   # then fill in the values
pnpm dev                       # http://localhost:3000
```

**Scripts**

```powershell
pnpm test              # unit tests and the Storybook stories, as tests
pnpm storybook         # the components, one state at a time
pnpm lint              # ESLint
pnpm typecheck         # TypeScript
pnpm build             # production build
pnpm test:rules        # Firestore rules and repository tests (starts the emulator; needs a JDK)
pnpm test:e2e          # end-to-end tests: builds the app for the emulators and runs Playwright in them (needs a JDK)
pnpm check:secrets     # after `pnpm build:e2e`: no server secret in what the browser downloads
pnpm emulators         # Firebase emulators (Auth and Firestore)
```

The first time on a new machine, run `npx playwright install chromium` so the stories can run as tests.

## Privacy

- Each person only reads and writes their own books: the Firestore rules deny everything else.
- Her real spreadsheets and personal data never go into Git.
- No analytics.

## Documentation

- [Roadmap](ROADMAP.md)
- [API](docs/API.md)
- [Design](docs/DESIGN.md)
