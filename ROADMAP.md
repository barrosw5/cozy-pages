**English** | [Português](ROADMAP.pt.md)

# ROADMAP: JustRead, a book library app (PWA, Next.js + TypeScript + Firebase)

## How to use this file

- Tick `[x]` only when the step works **and you can explain it in your own words**.
- Follow the phases in order. Each one ends with something that works.
- You write the code. Use AI to explain concepts and errors and to review, not to generate the solution.
- When you are stuck: read the whole error, try for 20–30 minutes, then ask for a hint.
- There are no deadlines. Take one small step at a time.
- **Features first, looks last.** Phases 1–12 are about making everything work with plain, unstyled HTML. Design and UX only start in Phase 13.
- At the end of each phase, write 3 things you learned in `docs/learning.md`.

## Project rules

- Made for one person first: her needs decide what goes in.
- Offline-first: the app opens, shows the library, and saves edits without internet. Only searching for new books and loading covers need it.
- TypeScript in `strict` mode. No `any`. Validate everything that comes from outside (Google, CSV, Firestore) with `zod`.
- UI components only show data and send events. Rules and data access live in `src/lib/`, which knows nothing about React.
- **Organise components and pages like barrosw5.dev.** A `page.tsx` is an empty shell that only assembles components (no state, no logic, no data calls). Components live in `src/components/`, one folder per feature plus `shared/` and `ui/`, and each one calls its own hook (`src/hooks/`) for state and logic. Never create `src/pages/` (it would turn on the old Pages Router).
- **Storybook for every component.** Every component in `src/components/` has a `.stories.tsx` next to it, with one story per state (default, loading, empty, error, disabled...). A story's `title` names its folder (`Shared/BookCard` → `shared/BookCard.tsx`). Story and test data lives in `components/fixtures/`.
- Firestore is only touched through the repository layer (`src/lib/repo/`), so the database can be swapped later.
- Keys and config live in `.env.local` (and in Vercel's settings), never in Git. Restrict every API key in Google Cloud. The Google Books key is server-only: it never starts with `NEXT_PUBLIC_`.
- Google Books content (covers, synopses) is shown, not copied, unless the current terms say otherwise. Read them again in Phase 5.
- Her real Excel and personal data never go into Git.
- **Before every task, read `CLAUDE.md` and this roadmap**, and check the work fits both. When a step is done, tick it in `ROADMAP.md` and `ROADMAP.pt.md` in the same PR. Both roadmaps (and both READMEs) always say the same thing: change one, change the other.
- **`main` is protected: never commit or push straight to it.** Work goes through a branch and a pull request, and a PR merges only with the GitHub Actions checks green. Merges are **squash**, so the PR title becomes the commit message and follows **Conventional Commits** (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `perf`).
- **Before adding code**, use the first option that fully works: what already exists in the repo, then the platform, then an installed dependency, and only then new code. Never add a dependency for a few lines, or an abstraction nobody asked for. This never overrides the rules on tests, stories, docs and text.
- **Language:** decide in Phase 0 whether the app is bilingual (`en` and `pt`). If it is, no feature ships in only one language, no user-facing text is hardcoded in components (everything goes through `t('key')`), both message files always have the same keys (a test fails the CI otherwise), and dates, numbers and prices are formatted for the locale with `Intl`. Portuguese is from Portugal ("ecrã", "guardar"). Aria labels, `alt` text and error messages are translated too.
- **Style with design tokens only.** Colours, type scale, spacing and corners come from the tokens in `globals.css`, through their Tailwind classes. Never raw values (`#fff`, `text-[42px]`, `p-[13px]`): a new value becomes a token first. The look follows `docs/DESIGN.md`. Light and dark themes use the theme colours, never colours that only work in one mode.
- **Mobile first, and responsive in height too.** Write the phone styles first and add larger screens with breakpoints (`md:`, `lg:`). If a page's content fits the screen, it does not scroll and the footer sits at the bottom: free height is filled with flex, not with big fixed padding. Check short screens too (for example 360×640).
- **Stories are states.** A story is named after its state (`Empty`, `Loading`, `Dark`...) and the user opens and interacts with it by hand. Its `play` only **checks** that state and never clicks or changes it. Click-and-check interaction tests go in separate stories tagged `!dev`. Never pin the language in a story (the toolbar chooses it), and pin the theme only when the theme is the state. Stories run as tests and CI runs `build-storybook`.
- **Tests:** every user-facing flow gets an end-to-end test, and **every bug found by hand gets a regression test** that fails when the bug comes back (check it does, by putting the bug back once). Find elements by role and accessible name (`getByRole`), like a user would. Read texts from the translations, never hardcode them. A shared `fixtures.ts` fails any test that logs a console error.
- **Documentation:** every exported function in `src/lib/` and in the route handlers has **TSDoc** (what it does, parameters, return value, errors it can throw). Every HTTP endpoint (route handlers, and calls to Google Books or PORBASE) is documented in `docs/API.md`: method, path, auth, request, responses and error codes, with an example. Changing an endpoint means updating its docs in the same PR.
- **Environment and tooling:** every new environment variable goes in `.env.example` (without the value) and in Vercel's settings, in the same PR. `NEXT_PUBLIC_` is only for values that can be public, and those are baked in at build time, so changing one needs a redeploy. Node is pinned in `engines.node` and `.node-version`, and pnpm in `packageManager`.

## What the prototype proved

The throwaway prototype (`just-read-teste`) answered "is this worth building?". Keep this table: it is the reason the stack below exists.

| Test                                                                     | Result                                                                                                |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Google sign-in, Firestore saving                                         | Works                                                                                                 |
| Barcode scanner on her phone (Firefox, Android)                          | Works, after allowing the camera                                                                      |
| ISBN lookup (Google Books) with synopsis                                 | Works                                                                                                 |
| Covers: Google first, Open Library as fallback                           | Works. Google alone missed some                                                                       |
| CSV import of her two sheets                                             | Works. 24 books, fields filled                                                                        |
| Covers by title for imported books                                       | About 60–70%, a few wrong matches                                                                     |
| PORBASE (national library) from the browser                              | **Blocked** by the browser (CORS). Needs a server, so Phase 5 tries it through a Vercel route handler |
| Offline editing, two-device sync, shared wishlist, her using it for days | **Not tested yet** (they become Phases 8, 10 and 12)                                                  |

## Why Firebase and not Supabase

|                 | Firebase (Firestore)                                                          | Supabase (Postgres)                                                                     |
| --------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Offline**     | Built in: local cache, queued writes, multi-tab, sync when back online        | Not built in. Needs an extra layer (PowerSync, ElectricSQL, RxDB) or your own sync code |
| **Data model**  | Documents. Fine for a library of a few hundred books                          | Relational. Better for authors, series and statistics                                   |
| **Search**      | No full-text search. Search in the browser (fine at this size)                | Real SQL and full-text search                                                           |
| **Free plan**   | Spark: no card, never pauses                                                  | Free projects pause after a period of inactivity                                        |
| **Security**    | Firestore rules                                                               | Row Level Security (RLS)                                                                |
| **Server code** | Cloud Functions need the paid plan (Blaze). Not needed here: Vercel covers it | Edge Functions on the free plan                                                         |
| **Lock-in**     | High                                                                          | Low, it is plain Postgres                                                               |

**Decision:** Firebase. The one thing the app must do well is work offline in a shop, and Firestore does that with a few lines of config. With Supabase it would be a whole extra project. The weak spots (no search, no joins) barely matter for one person's library.

**When to revisit:** if series, authors and yearly statistics start to hurt, or if offline matters less. The repository layer (Phase 3) is there so that switching costs weeks, not a rewrite.

## Hosting decision: Vercel for the app, Firebase for the data

|                               | Firebase Hosting (static export)         | Vercel                                                     |
| ----------------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| **What runs**                 | Only files. All code runs in the browser | Files, plus server code (route handlers, server rendering) |
| **Hide a key / call PORBASE** | Not possible, there is no server         | Possible with a route handler, for free                    |
| **Branch previews**           | Preview channels                         | Automatic for every pull request                           |
| **Setup**                     | One console for everything               | A second service. The sign-in needs extra setup (Phase 2)  |
| **Free plan**                 | Spark, no card                           | Hobby plan, meant for non-commercial use                   |

**Decision:** Vercel hosts the Next.js app. Firebase only provides Auth and Firestore.

Why: route handlers give us server code at no cost, so the Google Books key stays on the server and PORBASE (the one thing the prototype could not do) becomes possible. Vercel also makes Next.js and branch previews very simple.

The cost: a second service and account, the Hobby plan is for non-commercial use (fine for a personal app, revisit if it ever earns money), and the Firebase sign-in needs extra setup on a non-Firebase domain.

The data and the login still live in the browser through Firestore. Server code is only for outside APIs, so there is no Firebase Admin SDK and no Firebase secret on Vercel.

## Architecture

```
React components (UI)
   ↓ events        ↑ state (hooks, TanStack Query)
src/lib/repo/ (repository: the only code that calls Firebase)
   ↓
Firebase SDK (Auth + Firestore with persistent local cache)
   ↓
Firestore  users/{uid}/books/{bookId}
           wishlists/{shareId}

Route handlers on Vercel (src/app/api/), keys stay on the server:
Google Books, PORBASE      (Open Library covers load straight from the browser)
```

```
just-read/
├── src/
│   ├── app/                 # Next.js routes: page.tsx files are empty shells, and api/ route handlers
│   ├── components/          # one folder per feature + shared/ and ui/; each .tsx has a .stories.tsx next to it
│   │   ├── library/         # e.g. BookList, BookCard, BookForm
│   │   ├── layout/          # app shell, navigation
│   │   ├── shared/          # pieces reused across features
│   │   ├── ui/              # primitives (buttons, inputs, dialogs)
│   │   └── fixtures/        # data for stories and tests
│   ├── lib/
│   │   ├── firebase.ts
│   │   ├── repo/            # books, wishlist
│   │   ├── domain/          # types, zod schemas, rules (no React)
│   │   ├── isbn/            # validation, conversion
│   │   ├── sources/         # googleBooks, openLibrary
│   │   └── csv/
│   └── hooks/
├── .storybook/              # Storybook config
├── tests/                   # e2e (Playwright)
├── docs/                    # learning.md, needs.md, decisions.md
├── firestore.rules
├── firestore.indexes.json
├── firebase.json
├── ROADMAP.md
├── ROADMAP.pt.md
└── README.md
```

---

## Phase 0: Close the prototype and set up the tools

**You learn:** what each tool does, and what a clean project start looks like.

### 0.1 Close the prototype

The prototype ran on a public site only because it had to be tested on a real phone: the camera needs HTTPS and the phone has no access to `localhost`. It was never meant to stay up.

- [x] Switch the site off (`firebase hosting:disable`). It now returns 404
- [x] Replace the Firestore rules with "deny everything"
- [x] Shut down the extra Google Cloud project `justread-516816` (IAM & Admin > Settings > Shut down). It held the prototype's Books key, which was exposed in the site's public JavaScript. From now on use only `justread-62ef9`
- [x] Create the new Books API key inside `justread-62ef9` (name `books api`, restricted to the Books API). Phase 5 changes its application restriction
- [x] In Firebase > Authentication > Users, delete your test user, or keep it if you reuse the project
- [x] In Firestore, delete the test data (`users`, `wishlists`)
- [x] Decided: use only the Firebase project `justread-62ef9`. A Firebase project is a Google Cloud project, so there is just one

### 0.2 Tools

- [x] Install **Node.js LTS** and check `node -v`
- [x] Choose a package manager (`npm` or `pnpm`) and stick with it
- [ ] Install the **Firebase CLI**: `npm i -g firebase-tools`, then `firebase login`
- [x] Create a Vercel account (sign in with GitHub)
- [ ] Install a **JDK** (the Firestore emulator needs Java)
- [ ] Install VS Code extensions: ESLint, Prettier, Tailwind CSS IntelliSense (for later)

### 0.3 Create the project

- [x] `npx create-next-app@latest just-read` with TypeScript, ESLint, App Router, `src/` directory and the `@/*` import alias
- [x] Turn on `"strict": true` in `tsconfig.json` and add `noUncheckedIndexedAccess`
- [x] Add Prettier and a `format` script
- [x] Add **Vitest** for unit tests and run one dummy test
- [ ] Add **Storybook** (`pnpm dlx storybook@latest init`) with the Vitest addon, so stories also run as tests, and the a11y addon. Add `storybook` and `build-storybook` scripts and write one example story
- [ ] Create the empty folders `src/components/{layout,shared,ui,fixtures}` and `src/hooks/`, and write the layer rules (page → component → hook → `lib/`) in `docs/decisions.md`
- [ ] Create `CLAUDE.md` with the project rules above (it starts with "read this file and ROADMAP.md first"), and keep `AGENTS.md` as Next.js generated it
- [ ] Create `.env.example`, `docs/API.md` and a first `docs/DESIGN.md` (even a few lines), and pin Node and pnpm (`engines.node`, `.node-version`, `packageManager`)
- [ ] Decide whether the app is bilingual (`en` and `pt`). If yes, set up **next-intl** now: `src/i18n/messages/{en,pt}.json` and a test that both have the same keys. It is much cheaper now than after the screens exist
- [ ] Protect `main` on GitHub (require a PR and green checks) and add `.github/workflows/ci.yml` (lint, type-check, tests, build, `build-storybook`) and `pr-title.yml` (the PR title must be a Conventional Commit). From here on, work goes through branches and PRs
- [ ] Leave `next.config.ts` as it is for now (no static export: the app runs on Vercel). It gets a rewrite for the sign-in later (Phase 2)
- [x] Set up the `.gitignore` (keep `.env*.local`, `.vercel/`, `.firebase/`, `node_modules/`)
- [ ] Create `README.md` (what it is, in 3 lines), `docs/learning.md` and `docs/decisions.md` (copy the "Why Firebase" and "Hosting" sections)
- [x] Copy this roadmap to the root, then create the repo:

```powershell
git init -b main
git add .
git status          # check what is going in
git commit -m "chore: initial project"
gh repo create just-read --private --source=. --remote=origin --push
```

- [x] On vercel.com, import the GitHub repo and check that the starter page deploys

**Done when:** `npm run dev` opens the starter page, `npm test` passes, and the starter page is live on a `*.vercel.app` address.

---

## Phase 1: TypeScript, React and Next.js basics

If you already know this, do only the "Done when" and move on.

**You learn:** enough to avoid copying code blindly.

- [ ] TypeScript: types vs interfaces, unions, generics, narrowing, `unknown` vs `any`, `as const`
- [ ] React: components, props, state, effects, and why effects are often the wrong tool
- [ ] React: lists and keys, controlled inputs, custom hooks, context
- [ ] Next.js App Router: server vs client components, `"use client"`, layouts, routing, `useSearchParams`, route handlers
- [ ] Practice exercise: a page with a list of fake books, a text filter and a "mark as read" button, with 3 tests

**Done when:** you can explain what `"use client"` does and what a route handler is for.

---

## Phase 2: Firebase and sign-in

**You learn:** Firebase config, auth state, the emulators, and why the Firebase `apiKey` is not a secret while the Books key must be restricted.

- [ ] `npm i firebase`
- [ ] Create `.env.local` with the `NEXT_PUBLIC_FIREBASE_*` values, and an `.env.example` without values
- [ ] Add the same variables in Vercel > Settings > Environment Variables
- [ ] `src/lib/firebase.ts`: initialize the app once. Create Firestore with `persistentLocalCache` and `persistentMultipleTabManager` (browser only)
- [ ] `firebase init emulators` (Auth and Firestore). Run the app against the emulators in development
- [ ] Auth context: `onAuthStateChanged`, a `useAuth()` hook, `loading` / `signedOut` / `signedIn` states
- [ ] Sign in with Google (`signInWithPopup`). Test on the phone: if the popup fails on iPhone, switch to `signInWithRedirect`
- [ ] Make the sign-in work on the Vercel domain. Browsers that block third-party storage (Safari on iPhone) break the Firebase sign-in when `authDomain` is a different domain. The usual fix: set `authDomain` to your own domain, add a rewrite in `next.config.ts` that sends `/__/auth/*` to `https://justread-62ef9.firebaseapp.com/__/auth/*`, and add `https://YOUR-DOMAIN/__/auth/handler` to the OAuth client's redirect URIs. Re-read the current Firebase docs on this before doing it
- [ ] Sign out, and route protection (redirect when signed out)
- [ ] Add `localhost`, your `*.vercel.app` domain and the final domain to Authentication > Settings > Authorized domains

**Done when:** you sign in on the PC and the phone, on the real Vercel address, and your `uid` shows on screen.

---

## Phase 3: Domain model, rules and repository

**You learn:** modelling with types, validating data from outside, and securing Firestore before writing any screen.

- [ ] Write down what a book has: title, authors, ISBN, publisher, language, pages, genre, status, price, dates, rating, review, notes, cover
- [ ] Types and **zod schemas** in `src/lib/domain/` (`Book`, `Status`, `Note`). Required: only the title
- [ ] Statuses: `wishlist`, `owned`, `reading`, `read`. Decide whether "to read" and "to buy" are the same thing for her
- [ ] Decide the document id: ISBN when there is one, a random id otherwise
- [ ] Store the ISBN as text, and the dates as ISO strings
- [ ] Firestore converters, so documents are parsed with zod when read
- [ ] A repository interface (`BookRepo`: list/subscribe, get, save, remove) and its Firestore implementation
- [ ] **Security rules** in `firestore.rules`: each user only reads and writes `users/{uid}/**`, deny everything else
- [ ] Validate field types and sizes in the rules (document limit is 1 MiB)
- [ ] Rules tests with the emulator (`@firebase/rules-unit-testing`): allowed, other user's data denied, signed-out denied
- [ ] Unit tests for the schemas (empty title, wrong types, extra fields)

**Done when:** the rules tests pass, and you cannot read another user's books even by trying.

---

## Phase 4: Library (add by hand, list, edit)

**You learn:** real-time subscriptions, optimistic UI and offline behaviour.

- [ ] `useBooks()` hook with `onSnapshot` and `includeMetadataChanges`, exposing `pending` per book
- [ ] Build the list and the form as components in `src/components/library/`, each with its `.stories.tsx` (default, loading, empty, error). The page only assembles them
- [ ] Add a book by hand (title required)
- [ ] List with loading, empty and error states
- [ ] Book detail and edit form, with validation messages
- [ ] Change status quickly from the list
- [ ] Delete with confirmation
- [ ] Do not re-render the list while someone is typing in a field (the prototype had this bug)
- [ ] Search by title, author and ISBN, ignoring accents and case
- [ ] Filters (status, genre) and sorting (title, date added)
- [ ] Pagination: show 20 at a time, "show more"
- [ ] Show a "not synced yet" mark on pending writes
- [ ] Test offline in DevTools: add and edit offline, reconnect, confirm they sync

**Done when:** she can add, find and edit a book with no help, and edits made offline are not lost.

---

## Phase 5: Add by ISBN and book data

**You learn:** calling external APIs safely, caching, and reading API terms.

- [ ] ISBN utilities: strip hyphens, validate the check digit, convert ISBN-10 ↔ ISBN-13, tests with real examples
- [ ] **Read the current Google Books API terms** and write down what you may store (title and author? covers? synopses?) in `docs/decisions.md`
- [ ] Use the `books api` key from Google Cloud. Save it as `GOOGLE_BOOKS_KEY` (no `NEXT_PUBLIC_`) in `.env.local` and in Vercel
- [ ] **Change the key's restriction:** a call made by a server has no website referrer, so the current "HTTP referrers" restriction would make Google reject it. Set the application restriction to "None" and keep only the **Books API** restriction, then set a daily quota cap
- [ ] Route handler `src/app/api/books/[isbn]/route.ts`: validate the ISBN first (so it cannot be used as an open proxy), call Google with the server key, parse with `zod`, and return only the fields you need. Handle 403, 429 and no results
- [ ] Protect the route handlers: accept only signed-in users (check the Firebase ID token on the server, for example with `jose` and Google's public keys, which needs no admin secret) and add a simple rate limit
- [ ] `sources/googleBooks.ts`: the browser-side client that calls your route handler, with error handling (no network, 403, 429, no results)
- [ ] `sources/openLibrary.ts`: cover by ISBN, with `?default=false` so you can tell when there is none
- [ ] Optional, and the thing the prototype could not do: a route handler that asks **PORBASE** for the book (a server has no CORS problem). Test it with 20 Portuguese books and use it to fill in missing publishers
- [ ] Cover order: her own photo, then Google, then Open Library, then a placeholder
- [ ] Lookup screen: type an ISBN, see the result, edit it, save
- [ ] Prefill title, author, publisher, language and pages when saving (the prototype proved this is what she expects)
- [ ] Do not overwrite what she typed when a book is scanned twice
- [ ] Detect duplicates (same ISBN already in the library) and say so
- [ ] Cache lookups in memory (TanStack Query) and respect the daily quota
- [ ] Show the "powered by Google" attribution as the terms require
- [ ] Take a photo of a cover, shrink it in the browser and store it (it must fit in the document)

**Done when:** you add 20 of her books by typing the ISBN and most have title, author and cover.

---

## Phase 6: Barcode scanner

**You learn:** camera permissions, `getUserMedia`, and a library that works where the browser API does not exist.

The prototype used the `barcode-detector` ponyfill. It worked on her phone.

- [ ] `npm i barcode-detector`. Check the current version and how it loads its WebAssembly file
- [ ] `<Scanner />` component: ask for the camera, show the video, stop the tracks on unmount (no leaks)
- [ ] Detect only EAN-13 starting with 978 or 979
- [ ] Do not scan the same code twice in a row
- [ ] Friendly messages for each error: permission denied (`NotAllowedError`), no camera, insecure context
- [ ] Always keep the "type the ISBN" fallback
- [ ] Optional: torch button, and a short vibration or beep on success
- [ ] Scan several books in a row, then review them in a list
- [ ] Test on Android (Chrome and Firefox) and on iPhone (Safari)
- [ ] Count how many of 15 of her books are read on the first try, and how long it takes

**Done when:** 13 or more of 15 books are read in a few seconds each, on her phone.

---

## Phase 7: Import and backup

**You learn:** parsing messy real data, previews, and not losing user data.

Make the backup **before** she moves her Excel data over.

- [ ] Export everything to JSON with a `schemaVersion`, and to CSV
- [ ] Restore from JSON: validate first, ask for confirmation, then write in batches (maximum 500 operations each)
- [ ] Test: export, import into an empty account, and the data is identical
- [ ] CSV import with `papaparse`: handle `,` and `;`, UTF-8, quotes, dates and empty cells
- [ ] Map her columns to the book fields. Her "read" sheet and "wishlist" sheet have different layouts
- [ ] Show a **preview with errors** before importing anything
- [ ] Detect duplicates and never delete anything automatically
- [ ] Decide what a ticked box means in the wishlist sheet (the prototype read it as "owned". Confirm with her)
- [ ] Find covers and synopses for imported books by title and author, labelled "matched by title", with a way to correct a wrong match
- [ ] Test with an invented CSV first, then with a copy of hers

**Done when:** her books are in the app, the total matches her sheet, and a restore works.

---

## Phase 8: Shared wishlist

**You learn:** public data with secure rules, and privacy.

- [ ] Use a **random share id**, not the user's `uid` (the prototype exposed the `uid` in the link)
- [ ] `wishlists/{shareId}` holds a copy of the wishlist items, with an `ownerUid` field
- [ ] Rules: anyone with the link can `get`, nobody can `list`, only the owner can write or delete
- [ ] `/w/[id]` page (a normal dynamic route now): read-only, real-time, with "no longer shared" and "not found" states
- [ ] Create the link, copy it, and stop sharing
- [ ] Keep the public copy in sync after real changes only, and no more often than needed
- [ ] Rules tests for all of the above
- [ ] Test the link on another phone with no account

**Done when:** a friend opens the link without signing in and sees the changes as you make them.

---

## Phase 9: Reading features

**You learn:** richer models and derived data.

Adjust this phase to what you learn from her.

- [ ] Start and finish dates, rating (1–5), review
- [ ] Current page and a progress bar
- [ ] Notes with a page number
- [ ] Re-reads: decide the model (a list of reads per book)
- [ ] Series: a field for series name and number, and a grouped view
- [ ] Reading statistics: books per year and per genre, pages read
- [ ] Yearly summary
- [ ] Lists or tags, if she asks for them
- [ ] Unit tests for every calculation (dates, counts, edge cases such as a book with no finish date)

**Done when:** the numbers on the stats page match a manual count of a small sample.

---

## Phase 10: PWA that works

**You learn:** service workers, caching strategies, and iOS limits. This is the working PWA, not the pretty one.

- [ ] `app/manifest.ts` with name, `display: standalone`, colours and icons (192, 512, and a maskable icon)
- [ ] Apple touch icon and `apple-mobile-web-app` tags
- [ ] Service worker with **Serwist** (or similar). Check which Next.js versions it supports
- [ ] Cache the app shell so it opens with no internet. Network-first for HTML, cache-first for static files
- [ ] Do not cache Firebase auth or Firestore requests in the service worker (Firestore has its own cache)
- [ ] Update flow: tell her when a new version is ready, and reload on request
- [ ] "Install" instructions or button (Android prompt, iPhone "Add to Home Screen")
- [ ] Full offline test: install, airplane mode, open, edit, reconnect, check sync
- [ ] Test two devices at once and a conflict (same book edited on both)
- [ ] Know the iOS limits (storage can be cleared after weeks of non-use) and say so in the docs
- [ ] Lighthouse PWA audit

**Done when:** the installed app opens and works offline on both her phone and yours, and changes sync when you reconnect.

---

## Phase 11: Quality and security

**You learn:** tests that catch real bugs, CI, and a security review.

- [ ] Component tests (React Testing Library) for the forms and the list
- [ ] End-to-end tests with **Playwright** against the emulators: sign in, add, edit, search, import
- [ ] Write the e2e tests the way the rules say: `e2e/fixtures.ts` that fails on any console error, one spec file per area, `getByRole` locators, texts read from the translations, and a regression test for every bug found by hand
- [ ] Run each spec on desktop (Chromium, Firefox, WebKit) and on an Android and an iPhone profile. On a PR, run the phones only for the tests tagged `@phone`
- [ ] In CI, run Playwright inside its Docker image, and keep its tag equal to the `@playwright/test` version in `package.json`
- [ ] TSDoc on every exported function in `src/lib/` and the route handlers, and `docs/API.md` complete
- [ ] GitHub Actions: lint, type-check, unit tests, rules tests, build, and `build-storybook` (a broken story blocks the PR)
- [ ] Security review: rules, restricted keys, `.env` not in Git, no secrets in the built files
- [ ] Turn on **App Check** (reCAPTCHA) so only your app can use the Firebase project
- [ ] Set a budget alert in Google Cloud and a daily quota cap for the Books API
- [ ] Basic accessibility: labels, keyboard use, contrast, focus order
- [ ] Error handling: a global error boundary and clear messages, never a blank screen
- [ ] Remove old data and test accounts

**Done when:** CI is green and you can explain every rule in `firestore.rules`.

---

## Phase 12: She uses it for real

- [ ] Use the Vercel production deploy and install it on her phone
- [ ] Let her use it for one or two weeks
- [ ] Write down what bothers her
- [ ] Fix the 3 biggest problems
- [ ] Ask: does she prefer it to the spreadsheet?

**Done when:** she stops needing the Excel. This is the test that matters most.

---

## Phase 13: Design and UX (only now)

Everything works. Now it is made good to use. Design **mobile first**, then adapt for the PC.

**You learn:** design systems, responsive layout and polish.

- [ ] Collect what you like (3–5 apps) and what she likes. Decide a tone
- [ ] Write `docs/DESIGN.md` (tone, colours, type, motion) before restyling anything, and keep it in sync with the tokens
- [ ] Design tokens: colours, type scale, spacing, radius, shadows. Light and dark theme. Draw them in Storybook (a *Foundations/Design tokens* page) and add a theme switch to the toolbar
- [ ] Add **Tailwind CSS** and a set of accessible components (for example shadcn/ui with Radix). Know what each one does
- [ ] Sketch the main screens on paper, for the phone and for the PC, and show her
- [ ] **Mobile:** bottom navigation, a large "add" button, cards with covers, thumb-friendly sizes, safe areas (notch), pull-to-refresh if it fits
- [ ] **Desktop:** sidebar or top navigation, a grid of covers, a wider detail panel, keyboard shortcuts
- [ ] Scanner screen: a clear frame, feedback on a successful scan
- [ ] Empty, loading and error states that look finished (skeletons instead of spinners)
- [ ] Small animations and page transitions that respect "reduce motion"
- [ ] Typography, an app icon, a splash screen, an `og` image
- [ ] Check accessibility again (contrast, focus, screen reader), now with the Storybook a11y addon on every story
- [ ] Check every story at phone and desktop widths with the Storybook viewport toolbar
- [ ] Performance: Lighthouse above 90 on mobile, images sized correctly, fonts loaded well
- [ ] Test on small and large phones, a tablet, and the PC
- [ ] Redo the Google attribution in the official format

**Done when:** she says it is nice to use, and Lighthouse passes.

---

## Phase 14: Release

- [ ] Production deploys on every push to `main` through Vercel's GitHub integration (GitHub Actions only runs the checks)
- [ ] Custom domain, if you want one, with HTTPS (and update the authorized domains and OAuth redirect URIs)
- [ ] Check the preview deploys Vercel makes for each pull request (their addresses change, so sign-in fails there unless the domain is authorized in Firebase)
- [ ] A page with a privacy note: what is stored and where
- [ ] README with screenshots and the decisions you made
- [ ] Export a backup before every big change

---

## Later, only if she asks

- Publish to the Play Store with a Trusted Web Activity or Capacitor
- Reading goals and reminders
- Recommendations and reading lists
- Share a finished book or a review
- Move to Postgres if the data starts to need it

## Routine for every task

1. Pick one box.
2. Write in 2–3 sentences what you will do.
3. If it is a rule or a calculation, write a test first.
4. Implement.
5. Run the tests and try it on the phone.
6. Ask for a review and understand each suggestion before applying it.
7. Make a small commit and tick the box.
