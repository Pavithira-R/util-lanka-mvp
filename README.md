# Util Lanka

[![CI](https://github.com/Pavithira-R/util-lanka-mvp/actions/workflows/ci.yml/badge.svg)](https://github.com/Pavithira-R/util-lanka-mvp/actions/workflows/ci.yml)

**A peer-to-peer marketplace for renting out under-used assets in Sri Lanka**: kitchens, vehicles, equipment, storage rooms and parking spaces. Owners earn from things that would otherwise sit idle, and small businesses get affordable access to what they need. The pilot covers the Northern Province.

**Live demo: [pavithira-r.github.io/util-lanka-mvp](https://pavithira-r.github.io/util-lanka-mvp/)**

![Util Lanka home page](docs/screenshots/home.png)

## Features

- **Browse and search** listings by keyword, category, price, trust labels and **district or town**, across the Jaffna, Kilinochchi, Mannar, Mullaitivu and Vavuniya districts.
- **Map view** showing listings as price pins on an OpenStreetMap map, filtered by the current search.
- **Listing details** with a photo gallery, specs, host profile and reviews.
- **Daily or hourly booking**, with a cost breakdown: the rental, a 5% platform fee and a refundable deposit of half the rental.
- **Checkout** that checks the renter's Sri Lankan NIC number before sending the request.
- **List an asset** with up to 3 photos. New listings show up straight away across the site.
- **Owner dashboard** where hosts approve or decline booking requests, pause listings and track their earnings and activity. A festival pause takes every listing offline for the Nallur festival week and restores them afterwards.
- **Works on phones**, with a mobile menu and layouts that fit small screens.
- **Reset Demo Data** button that returns the app to its starting data.

| Map view                                               | Owner dashboard                                    |
| ------------------------------------------------------ | -------------------------------------------------- |
| ![Map view of listings](docs/screenshots/map-view.png) | ![Owner dashboard](docs/screenshots/dashboard.png) |

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Browse Assets on a phone" width="300">
</p>

## What I improved

The app started as a hackathon prototype by [Arankan05](https://github.com/Arankan05). I forked it and turned it into a maintainable, tested project, while keeping the live demo working at every step:

- **Clean structure.** I split the code that was copied between pages into ES modules: data, core logic with no page code, shared UI pieces and one module per page. The site looks and behaves as before, and there is still no build step. ([#2](https://github.com/Pavithira-R/util-lanka-mvp/pull/2))
- **Unit tests.** There are 162 tests with Vitest and jsdom. The core logic (pricing, filters, bookings, storage and NIC validation) must stay at 100% coverage. ([#3](https://github.com/Pavithira-R/util-lanka-mvp/pull/3))
- **End-to-end tests.** There are 34 tests with Playwright that click through every main flow in a real browser, on desktop and phone screens. ([#7](https://github.com/Pavithira-R/util-lanka-mvp/pull/7))
- **Continuous integration.** GitHub Actions runs lint, the format check and both test suites on every pull request. ([#4](https://github.com/Pavithira-R/util-lanka-mvp/pull/4), [#7](https://github.com/Pavithira-R/util-lanka-mvp/pull/7))
- **Bug fixes** ([#6](https://github.com/Pavithira-R/util-lanka-mvp/pull/6), [#7](https://github.com/Pavithira-R/util-lanka-mvp/pull/7)):
  - User-entered text could run code on the page. It is now escaped.
  - Deposits are calculated consistently.
  - Hourly listings booked by date are priced correctly.
  - The festival pause now restores the right listings and survives a reload.
  - The mobile menu works on every page.
  - Several pages that were wider than a phone screen now fit.
- **Documentation.** An [architecture overview](docs/architecture.md), a [data model reference](docs/data-model.md), a [contributing guide](CONTRIBUTING.md) and a [changelog](CHANGELOG.md). ([#5](https://github.com/Pavithira-R/util-lanka-mvp/pull/5))
- **Earlier features.** District and town search, the map view, saved listings with photos, booking requests that reach the dashboard, and the demo reset.

## Built with

- HTML, CSS and JavaScript ES modules, with no framework and no build step
- [Leaflet](https://leafletjs.com/) and [OpenStreetMap](https://www.openstreetmap.org/) for the map. Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- `localStorage` for saved listings, bookings and dashboard data
- [Vitest](https://vitest.dev/), [Playwright](https://playwright.dev/), ESLint, Prettier and GitHub Actions for development
- GitHub Pages for hosting

## Getting started

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
git clone https://github.com/Pavithira-R/util-lanka-mvp.git
cd util-lanka-mvp
npm install
npm start
```

Then open the address it prints, usually `http://localhost:3000`. The site must be served over HTTP, because browsers do not load ES modules from files opened directly. The map loads Leaflet and the map tiles from the internet. Everything else works offline.

### Suggested walkthrough

1. On the home page, click **List an Asset**, fill in the form, add a photo and publish.
2. Open **Browse Assets**, switch to **Map**, and find your listing.
3. Open any listing, choose dates, enter your name and phone number, and click **Book Shared Asset**. At checkout, enter a NIC number such as `951234567V` and confirm.
4. Open **My Dashboard**. Your listing is under _My Listings_ and your request is under _Pending Booking Requests_. Approve it and watch the earnings update.
5. Click **Reset Demo Data** to start over.

## Testing

| Command                 | What it does                                                 |
| ----------------------- | ------------------------------------------------------------ |
| `npm test`              | Runs the unit tests.                                         |
| `npm run test:coverage` | Runs the unit tests with a coverage report in `coverage/`.   |
| `npm run test:e2e`      | Runs the end-to-end tests in Chromium, on desktop and phone. |
| `npm run lint`          | Checks the JavaScript with ESLint.                           |
| `npm run format:check`  | Checks the formatting with Prettier.                         |

Before the first end-to-end run, download the browser with `npx playwright install chromium`.

## Project structure

```text
*.html        The five pages, kept in the root for GitHub Pages
src/css/      Shared styles and per-page styles
src/js/
├── data/     Seed listings, towns and dashboard starting data
├── core/     Business rules with no page code: pricing, filters, bookings, storage
├── ui/       Pieces shared between pages: menus, popups, booking, photo upload
└── pages/    One entry module per page
tests/
├── unit/     Vitest unit tests
└── e2e/      Playwright end-to-end tests
docs/         Architecture, data model and screenshots
```

See [docs/architecture.md](docs/architecture.md) for how the layers fit together, and [docs/data-model.md](docs/data-model.md) for the saved data and pricing rules.

## Limitations

This is a front-end prototype with no backend. Listings, booking requests and dashboard data are saved in the browser's `localStorage`, so they stay on the device and browser where they were created. There are no user accounts or payments. A production version would need a backend with accounts, server-side pricing and NIC checks, and payments.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the setup, code style, tests and how to open a pull request. Changes are listed in the [changelog](CHANGELOG.md).
