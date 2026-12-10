# Changelog

All notable changes to this project are recorded here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- End-to-end tests with Playwright that click through the main flows on desktop and phone screens, including a check that every page fits a phone screen. CI runs them on every pull request.
- Architecture overview, data model reference, contributing guide, pull request template and this changelog.
- GitHub Actions workflow that runs lint, the format check and the unit tests with coverage on Node 22 and 24 for every pull request and push to `main`. The coverage report is kept as a workflow artifact. ([#4](https://github.com/Pavithira-R/util-lanka-mvp/pull/4))
- 144 unit tests with Vitest and jsdom for the core logic and shared UI modules. The core logic must stay at 100% coverage. ([#3](https://github.com/Pavithira-R/util-lanka-mvp/pull/3))
- Development tooling: `package.json` scripts, ESLint, Prettier, Vitest, `.editorconfig` and `.gitattributes`. ([#1](https://github.com/Pavithira-R/util-lanka-mvp/pull/1), [#2](https://github.com/Pavithira-R/util-lanka-mvp/pull/2))

### Changed

- All JavaScript is now ES modules in `src/js/`, split into data, core logic, shared UI and page modules. Code that was copied between pages, such as the mobile menu, popups, booking popup and pricing, now exists once. The site looks and behaves as before. ([#2](https://github.com/Pavithira-R/util-lanka-mvp/pull/2))
- Styles moved from `<style>` blocks in the HTML into `src/css/`. ([#2](https://github.com/Pavithira-R/util-lanka-mvp/pull/2))
- Inline `onclick` handlers replaced with event listeners. ([#2](https://github.com/Pavithira-R/util-lanka-mvp/pull/2))
- The site must now be served over HTTP (`npm start`) to run locally, because browsers do not load ES modules from `file://`.
- Node.js 22 or newer is required for development. ([#4](https://github.com/Pavithira-R/util-lanka-mvp/pull/4))

### Fixed

- The dashboard, listing details and checkout pages fit phone screens. They were wider than the screen, so phones zoomed out and showed them small. Fields shown side by side are now stacked on screens narrower than 480px, so dates are not cut off.
- When the site is served locally with `npm start`, links to a listing open that listing. The local server removed the `?id=` from `details.html` addresses, so every listing page showed the first listing. The live site was not affected.
- The refundable deposit is half of the whole rental for every booking. Daily and monthly bookings took half of one unit's price, whatever the length of the rental.
- Booking requests on the dashboard show the unit they were booked in. Monthly bookings were shown in days, such as "1 day(s)" for a one-month storage rental.
- A listing priced per hour and booked by dates is charged for 8 hours per day, instead of its hourly price per day.
- Turning the dashboard's festival pause off now turns back on only the listings it paused, and the pause is saved, so it stays on after a reload.
- Listing, booking and notification text is escaped before it is added to the page, so text containing HTML is shown as typed and cannot run code.
- "Sign In" is now "My Dashboard" and links to the host dashboard, since the demo has no accounts.
- "List an Asset" now opens the listing form on the checkout page too.
- The menu button on the home page now opens the mobile menu. The home page had no mobile menu before.
- The mobile menu drawer is now hidden on desktop screens. It added empty space below the header and showed faintly behind it.
- The mobile menu now closes after a link is tapped on every page, not only the home page.
- The "Publishing…" spinner on the dashboard now spins. ([#2](https://github.com/Pavithira-R/util-lanka-mvp/pull/2))

### Removed

- The README, to be rewritten once the restructure is finished. ([#1](https://github.com/Pavithira-R/util-lanka-mvp/pull/1))

## 2026-10-10

Improvements to the hackathon demo by [Pavithira-R](https://github.com/Pavithira-R).

### Added

- Map view on Browse Assets, with listings shown as price pins on an OpenStreetMap map.
- Location search by district or town, covering the five Northern Province districts.
- Reset Demo Data button on the dashboard.
- README with features, screenshots, the live demo link and credits.

### Changed

- Listing data moved into one shared file used by every page.
- New listings are saved with unique ids and their uploaded photos, so they appear on every page and after a reload.
- New listings use the signed-in host's profile.
- Listings published on any page appear under My Listings on the dashboard.
- Quick "Book Now" requests from the home and Browse Assets pages reach the dashboard, and hourly bookings work there too.

### Fixed

- The List an Asset button did not open the form on the home and Browse Assets pages.

## 2026-06-18: original version

The original app was built by [Arankan05](https://github.com/Arankan05) for a hackathon ([original repository](https://github.com/Arankan05/util-lanka-mvp)). It included the home page, Browse Assets with filters, listing details, checkout with the NIC check, the host dashboard, and the List an Asset form with photo upload.
