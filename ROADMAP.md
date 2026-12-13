**English** | [Português](ROADMAP.pt.md)

# ROADMAP: Cozypages, a book library app (PWA, Next.js + TypeScript + Firebase)

One big step at a time, in order. Tick `[x]` when it works. Each step ends with something you can use.

The project rules are in [CLAUDE.md](CLAUDE.md).

## 1. Project base

- [x] Close the prototype (site off, Firestore rules closed, new keys)
- [x] Tools installed (Node, pnpm, Firebase CLI, JDK, Vercel)
- [x] Next.js app with TypeScript `strict`, Prettier, Vitest, Storybook and `next-intl` (`pt` and `en`)
- [x] Deployed on Vercel, with `CLAUDE.md`, pinned versions and the folder structure
- [x] CI on GitHub Actions and a protected `main` (changes only land through a pull request with green CI)

**Done when:** a pull request only merges with green CI, and the home page is online.

## 2. Firebase and sign-in

- [x] Connect Firebase to the app, with Firestore saving offline
- [x] Auth and Firestore emulators for development
- [x] Sign in with Google and sign out, with protected pages
- [x] Make the sign-in work on the Vercel domain and on iPhone

**Done when:** you sign in on the PC and the phone, on the real address, and see your `uid`.

## 3. Light and dark theme

- [x] Colour tokens (background, text, accent...) as CSS variables in `globals.css`, each with a light and a dark value, used through Tailwind classes
- [x] Follow the system theme by default, with a switch (system, light, dark) that is remembered and shows no flash of the wrong theme on load
- [x] Every component looks right in both themes
- [x] Storybook: a theme switch as a global option in the toolbar (next to the language one), applied to every story
- [x] Check contrast in both themes with the Storybook a11y addon

**Done when:** you can switch between light and dark in the app and in Storybook, and no component looks wrong in either.

## 4. Data and security

- [x] Define what a book is (only the title is required) and the statuses: wishlist, owned, reading, read
- [x] Types and `zod` schemas, and a repository layer over Firestore
- [x] Firestore rules: each person only reads and writes their own books
- [x] Rules tests with the emulator, and schema tests

**Done when:** the tests pass and you cannot read another person's books, even by trying.

## 5. Name and design

- [x] Choose a new name (JustRead is already used): Cozypages, with the name, the domain and the GitHub name free
- [x] Pick a tone and a main idea that does not look like every other app (first idea: shelves of book spines, where a spine opens to show the cover, the synopsis and the rating; a grid of cards and a horizontal carousel as other views; both were dropped later for three pages, see step 14)
- [x] Write `docs/DESIGN.md` and add the design tokens for type, spacing, corners and motion (the colours and themes are step 3)
- [x] Rename the app everywhere (texts, repository, Vercel, Firebase display name)
- [x] Replace the theme switch with a day and night cycle that follows the visitor's clock: the sun, the moon and a lamp light the 3D shelves, and the page colours change with them (this supersedes the switch from step 3)
- [x] 3D open shelves (Three.js) with a loading screen, books that move a little forward on touch, and the spine colour taken from the cover

**Done when:** the name and the look are chosen, written in `docs/DESIGN.md` and available as tokens.

## 6. Library

- [x] Add, view, edit and delete a book by hand
- [x] Click a book on the shelf: it comes towards us, with a short card (title, author, collection, type, her rating, status, dates and notes) and an "Edit" button
- [x] A dedicated page for each book (`/books/[id]`) where every field can be edited
- [x] Reorder the books by dragging a book to a new place (on the shelf; with the keyboard, Alt and the arrow keys) and keep her order
- [x] A list with loading, empty and error states, and a quick status change
- [x] Search (ignoring accents and case) and a menu to choose what to see, on the list page (the shelf shows every book)
- [x] Mark what has not synced yet, and test editing with no Internet

**Done when:** she adds, finds and edits a book with no help, and edits made offline are not lost.

## 7. Home page and SEO

- [x] A public home page that explains what the app is and what it is for, like a product page, with "Try it" and "Sign in"
- [x] If she is already signed in, the home page goes straight to her library
- [x] Decide what "Try it" means (a demo with sample books and no account, or just the sign-in) and build it
- [x] SEO: title and description in each language, `hreflang`, social share image, `sitemap.xml`, `robots.txt` and structured data, working on the Vercel domain
- [ ] Add the site to Google Search Console and check that it gets indexed

**Done when:** Lighthouse SEO is 100 and Search Console shows the home page indexed.

## 8. Add by ISBN and by barcode

- [x] Validate and convert ISBNs (10 ↔ 13)
- [x] A route handler that asks Google Books with the key kept on the server, open only to signed-in users
- [x] Covers (her own, Google, Open Library); the spine colour is taken once through our server
- [x] An ISBN lookup screen that fills in the book, warns about duplicates and never overwrites what she typed
- [x] A barcode scanner using the camera, with typing the ISBN as a fallback
- [x] Find a book by its name, and send it straight to the wishlist
      **Done when:** you add 20 of her books by ISBN or camera and nearly all get title, author and cover.

## 9. Import and backup

- [x] Export everything to JSON and CSV, and restore from JSON
- [x] Import her CSV, with a preview of the errors and duplicate detection
- [x] Covers for imported books, matched by title and author
      **Done when:** her books are in the app, the total matches her sheet, and a restore works.

## 10. Shared wishlist

- [x] A link with a random id, which she can create and stop sharing
- [x] A read-only, real-time page that opens with no account
- [x] Rules and tests: anyone with the link can view, nobody can list, only the owner can write

**Done when:** a friend opens the link with no account and sees changes as they happen.

## 11. Reading

- [x] Dates, rating, review, current page and notes
- [x] Re-reads and series (a series is its own thing, with its total, a filter and the volumes you are missing; the volume number shows at the foot of the spine)
- [x] Statistics page: the books and pages she read this year, top 5 authors, favourite book and genres

**Done when:** the numbers match a manual count of a small sample.

## 12. PWA that works offline

- [x] Manifest, icons and install to the home screen
- [x] A service worker that lets the app open with no Internet and says when a new version is ready

**Done when:** the installed app opens and works offline on her phone and yours.

## 13. Quality and security

- [x] End-to-end tests with Playwright against the emulators (a real sign-in, adding, editing and deleting books, the list, the statistics, the shared wishlist, offline edits, accessibility with axe; they run in the CI)
- [x] Security review of the rules and the build: every rule explained and tested in `docs/SECURITY.md`, a check that no server secret reaches the browser, security headers
- [x] API keys: the Books key only works for the Books API and lives on the server; the Firebase browser key is public by design and is not restricted by site (that broke sign-in): the rules and App Check protect the data (see `docs/SECURITY.md`)
- [x] App Check in the code (reCAPTCHA v3, off until `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` is set)
- [x] Accessibility and error handling: pages for errors and for pages that do not exist (never a blank screen), a `main` and an `h1` on every page, and the 3D shelf falling back to a list when it cannot be drawn

**Done when:** CI is green and you can explain every rule in `firestore.rules`.

## 14. UX polish

- [x] Redesign from her sketches: the whole screen is the 3D shelf, with the buttons in the corners (a menu to choose what to see, the account, the sheets, a big "add" button), three pages (shelves, list, statistics) and only the fields she keeps (title, author, collection, type, publisher, pages, rating, status, notes; the ISBN stays hidden)
- [x] Phone first: sheet tabs and a big "add" button in the corners, a list with covers
- [x] Desktop: keyboard shortcuts
- [x] Finished empty, loading and error states, and subtle animations

**Done when:** she says it is nice to use.

## 15. Launch and real use

- [ ] Install it on her phone and let her use it for a week or two
- [x] Her first feedback: "author" instead of "authors", publisher and pages in the form, reading dates with only the year or the month and year, this year's books and pages instead of the calendar and the busiest year, "Romance hot" apart from plain romance, her own types (make, rename, remove and bring back), the back button closes what is open instead of leaving the app, and smoother animations (sheets, menus and pages measured at 60 fps; the 3D shelf stops drawing behind a sheet and draws fewer pixels on a slow device)
- [ ] Fix the 3 biggest problems
- [ ] A custom domain (if you want one) and a privacy note
- [ ] README with screenshots

**Done when:** she stops needing the Excel.

## Later, only if she asks

- Reading goals and reminders
- Recommendations and reading lists
- Share a finished book or a review
