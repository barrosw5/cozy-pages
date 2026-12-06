**English** | [Português](ROADMAP.pt.md)

# ROADMAP: JustRead, a book library app (PWA, Next.js + TypeScript + Firebase)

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

## 5. Library

- [ ] Add, view, edit and delete a book by hand
- [ ] A list with loading, empty and error states, and a quick status change
- [ ] Search (ignoring accents and case), filters, sorting and "show more"
- [ ] Mark what has not synced yet, and test editing with no Internet

**Done when:** she adds, finds and edits a book with no help, and edits made offline are not lost.

## 6. Add by ISBN and by barcode

- [ ] Validate and convert ISBNs (10 ↔ 13)
- [ ] A route handler that asks Google Books with the key kept on the server, open only to signed-in users
- [ ] Covers (her own, Google, Open Library) and, if it works, PORBASE for publishers
- [ ] An ISBN lookup screen that fills in the book, warns about duplicates and never overwrites what she typed
- [ ] A barcode scanner using the camera, with typing the ISBN as a fallback
- [ ] Test on Android and iPhone

**Done when:** you add 20 of her books by ISBN or camera and nearly all get title, author and cover.

## 7. Import and backup

- [ ] Export everything to JSON and CSV, and restore from JSON
- [ ] Import her CSV, with a preview of the errors and duplicate detection
- [ ] Covers and synopses for imported books, matched by title and author

**Done when:** her books are in the app, the total matches her sheet, and a restore works.

## 8. Shared wishlist

- [ ] A link with a random id, which she can create and stop sharing
- [ ] A read-only, real-time page that opens with no account
- [ ] Rules and tests: anyone with the link can view, nobody can list, only the owner can write

**Done when:** a friend opens the link with no account and sees changes as they happen.

## 9. Reading

- [ ] Dates, rating, review, current page and notes
- [ ] Re-reads and series
- [ ] Statistics (books per year and per genre, pages read) and a yearly summary

**Done when:** the numbers match a manual count of a small sample.

## 10. PWA that works offline

- [ ] Manifest, icons and install to the home screen
- [ ] A service worker that lets the app open with no Internet and says when a new version is ready
- [ ] Test in airplane mode, with two devices and with an edit conflict

**Done when:** the installed app opens and works offline on her phone and yours.

## 11. Quality and security

- [ ] End-to-end tests with Playwright against the emulators
- [ ] Security review: rules, restricted keys, no secrets in the build
- [ ] App Check, a budget alert and a daily quota for the Books API
- [ ] Accessibility and error handling (never a blank screen)

**Done when:** CI is green and you can explain every rule in `firestore.rules`.

## 12. Design and UX

- [ ] Pick a tone and write `docs/DESIGN.md`
- [ ] Design tokens for type, spacing and corners (the colours and themes are step 3)
- [ ] Phone first: bottom navigation, a big "add" button, cards with covers
- [ ] Desktop: side navigation, a grid of covers, keyboard shortcuts
- [ ] Finished empty, loading and error states, and subtle animations
- [ ] Lighthouse above 90 on mobile

**Done when:** she says it is nice to use.

## 13. Launch and real use

- [ ] Install it on her phone and let her use it for a week or two
- [ ] Fix the 3 biggest problems
- [ ] A custom domain (if you want one) and a privacy note
- [ ] README with screenshots

**Done when:** she stops needing the Excel.

## Later, only if she asks

- Publish to the Play Store
- Reading goals and reminders
- Recommendations and reading lists
- Share a finished book or a review
