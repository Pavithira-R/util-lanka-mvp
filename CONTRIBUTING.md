# Contributing

Thanks for helping improve Util Lanka. This guide covers setting up the project, where code belongs, testing, and how changes are proposed.

## Requirements

- [Node.js](https://nodejs.org/) 22 or newer. The repository's `.nvmrc` names version 24, so `nvm use` picks it up.
- npm, which comes with Node.js.
- Git.

Node.js is only needed for the development tools. The site itself is plain HTML, CSS and JavaScript and has no build step.

## Getting started

```bash
git clone https://github.com/Pavithira-R/util-lanka-mvp.git
cd util-lanka-mvp
npm install
npm start
```

`npm start` serves the site locally and prints the address to open, usually `http://localhost:3000`. Its settings in `serve.json` keep addresses such as `details.html?id=2` as they are, so the listing id is not lost.

Do not open the HTML files by double-clicking them. Browsers block ES modules on `file://` pages, so the scripts would not load. Any static server works, for example the Live Server extension for VS Code.

## Scripts

| Command                 | What it does                                                     |
| ----------------------- | ---------------------------------------------------------------- |
| `npm start`             | Serves the site locally.                                         |
| `npm test`              | Runs the unit tests once.                                        |
| `npm run test:watch`    | Runs the unit tests again on every change.                       |
| `npm run test:coverage` | Runs the unit tests and writes a coverage report to `coverage/`. |
| `npm run test:e2e`      | Runs the end-to-end tests in a browser.                          |
| `npm run lint`          | Checks the JavaScript with ESLint.                               |
| `npm run format`        | Formats the files with Prettier.                                 |
| `npm run format:check`  | Checks the formatting without changing files.                    |

The CI workflow runs `lint`, `format:check` and `test:coverage` on Node 22 and 24, and `test:e2e` on Node 24, for every pull request. Run them before you push.

## Where code belongs

Read [docs/architecture.md](docs/architecture.md) for the full picture. In short:

| Folder          | Put here                                                                     | Rules                                                                                                |
| --------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `src/js/data/`  | Seed data.                                                                   | Plain data only.                                                                                     |
| `src/js/core/`  | Business rules: pricing, validation, filtering, saving data.                 | No page (DOM) access. Use `core/storage.js` for `localStorage`. Every line must be covered by tests. |
| `src/js/ui/`    | Behaviour used by more than one page.                                        | May use the page. Find elements by id or class, never by position.                                   |
| `src/js/pages/` | Code for one page: rendering its content and connecting the pieces it needs. | Keep logic out of here: move rules into `core/`.                                                     |
| `src/css/`      | Shared styles in `styles.css`, styles for one page in `pages/<page>.css`.    | Use the CSS custom properties defined at the top of `styles.css`.                                    |

Further guidelines:

- **Use ES modules** with explicit, relative imports that end in `.js`.
- **Escape text before putting it in an HTML template.** Wrap any listing, booking or saved value in `escapeHtml` from `core/format.js`, or set it with `textContent` instead of `innerHTML`.
- **Never add inline event handlers** (`onclick="…"`) to HTML or to rendered markup. Use `addEventListener`, or one listener on a container for lists that are re-rendered, like the dashboard does.
- **Keep the HTML pages in the repository root.** GitHub Pages serves the site from there.
- **Save data only through `core/storage.js`**, and add any new key to `STORAGE_KEYS` so that Reset Demo Data clears it. Then document it in [docs/data-model.md](docs/data-model.md).
- **Write comments that explain why**, not what the next line does.

## Code style

Formatting is handled by [Prettier](https://prettier.io/) (`.prettierrc.json`: 100-character lines, double quotes, semicolons, trailing commas). The HTML pages are hand-formatted and excluded, because reflowing them can change the spacing between inline elements.

[ESLint](https://eslint.org/) (`eslint.config.js`) uses the recommended rules plus `eqeqeq`, `prefer-const` and `no-var`. Unused function arguments are allowed when their name starts with `_`.

`.editorconfig` sets two-space indentation and UTF-8 for editors that support it. `.gitattributes` keeps text files stored with LF line endings.

## Tests

### Unit tests

The unit tests use [Vitest](https://vitest.dev/) with [jsdom](https://github.com/jsdom/jsdom), which provides `document` and `localStorage` without a real browser.

- Test files live in `tests/unit/`, mirror the `src/js/` folders, and end in `.test.js`.
- `tests/setup.js` runs before every test. It clears `localStorage` and the page, and afterwards restores mocks and real timers.
- Tests run in the Sri Lanka time zone (`Asia/Colombo`), set in `vitest.config.js`, so date results are the same on every machine. Do not change `process.env.TZ` inside a test file: changing it in a running test worker causes intermittent "failed to find the runner" errors.
- `core/listings.js` reads saved listings once, when it is imported. To test it with saved data, set the data first, then call `vi.resetModules()` and import the module again. `tests/unit/core/listings.test.js` shows how.
- To simulate full or unavailable storage, mock `Storage.prototype.setItem` or `getItem` with `vi.spyOn`.

**Coverage:** `npm run test:coverage` fails if any part of `src/js/core/` drops below 100% for statements, branches, functions or lines. Add or update tests with every change to `core/`.

### End-to-end tests

The page modules, the booking popup, the List an Asset popup and the photo upload are covered by end-to-end tests instead. They use [Playwright](https://playwright.dev/) to open the real pages in Chromium and click through the main flows: search and filters, the booking popup, booking through checkout with NIC verification, publishing a listing, the dashboard, and the mobile menu.

- Before the first run, download the browser with `npx playwright install chromium`.
- Test files live in `tests/e2e/` and end in `.spec.js`. Shared steps, such as publishing a listing, are in `tests/e2e/helpers.js`.
- `playwright.config.js` starts the site on port 4173 and runs the tests on a desktop screen and, for `mobile.spec.js`, on a phone screen. When you run them locally and the site is already running on that port, the tests use it.
- Every test starts with empty storage, so it sees the seed data. A test that needs saved data creates it through the pages.
- Playwright dismisses alerts and confirms on its own, which cancels a confirm. Use `acceptNextDialog` from the helpers to accept one and check its message.
- When a test fails, `npx playwright show-report` opens a report with a trace of each step. In CI the report is kept as a workflow artifact.

The tests check behaviour, not looks. After a visual change, check the pages yourself at a desktop width and a phone width.

## Making a change

### Branches

Create a branch from an up-to-date `main`, named after the type of change:

| Prefix      | For                                  | Example                  |
| ----------- | ------------------------------------ | ------------------------ |
| `feature/`  | New behaviour                        | `feature/saved-wishlist` |
| `fix/`      | Bug fixes                            | `fix/daily-deposit`      |
| `refactor/` | Code changes that keep the behaviour | `refactor/listing-cards` |
| `test/`     | Tests only                           | `test/booking-popup`     |
| `docs/`     | Documentation only                   | `docs/data-model`        |
| `ci/`       | The CI workflow                      | `ci/node-26`             |
| `chore/`    | Tooling, dependencies, configuration | `chore/update-vitest`    |

### Commits

Write commit messages in the [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>: <what the commit does, in the imperative>
```

Types: `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `ci`, `chore`. For example:

```
fix: base the daily deposit on the whole rental
feat: keep the wishlist after a page reload
test: cover hourly bookings in the booking popup
```

Make **one commit per change**. A commit should do one thing, and the site and tests should work after every commit. Keep unrelated changes, such as formatting a file you did not otherwise touch, in their own commits.

### Pull requests

1. Push your branch and open a pull request against `main` of this repository.
2. Give it a Conventional Commits title and a description covering:
   - what changed and why
   - anything a reviewer should look at closely
   - how to test it
   - screenshots for visual changes
3. Wait for the CI checks to pass.
4. Pull requests are merged by the repository owner. Once merged, the change is live on GitHub Pages.

## Reporting a problem

Open an issue on GitHub with:

- the steps to reproduce it
- what you expected to happen and what happened
- the browser you used
- a screenshot if it helps

If the problem involves saved data, try **Reset Demo Data** on the dashboard first and say whether it still happens.
