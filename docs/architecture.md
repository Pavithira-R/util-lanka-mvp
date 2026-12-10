# Architecture

Util Lanka is a front-end prototype of a peer-to-peer rental marketplace for the Northern Province of Sri Lanka. It is plain HTML, CSS and JavaScript (ES modules) with **no build step and no backend**. Everything the demo saves lives in the browser's `localStorage`.

This document explains how the code is organised and how the pages work together. For the shape of the saved data, see [data-model.md](data-model.md).

## Folder layout

```
index.html            Home page
marketplace.html      Browse Assets: search, filters, grid and map views
details.html          One listing: photos, specs, host, reviews, booking card
checkout.html         Booking checkout with NIC check
dashboard.html        Host dashboard
assets/               Listing photos and the logo
docs/                 Project documentation
src/
├── css/
│   ├── styles.css    Styles shared by every page
│   └── pages/        Styles used by one page only
└── js/
    ├── data/         Seed data: listings, towns, dashboard starting data
    ├── core/         Logic with no page code: storage, listings, bookings,
    │                 pricing, NIC validation, locations, filters, formatting
    ├── ui/           Pieces shared between pages: mobile menu, popups,
    │                 booking popup, List an Asset form, photo upload, spinner
    └── pages/        One entry module per HTML page
tests/
├── setup.js          Runs before every unit test: clears storage and the page
├── unit/             Unit tests, mirroring src/js
└── e2e/              End-to-end tests that click through the pages in a browser
```

The HTML pages stay in the repository root because GitHub Pages serves the site straight from the root of `main`.

## Layers

The JavaScript is split into four layers. Each layer only imports from the layers below it.

```mermaid
flowchart TD
    pages["pages/<br/>one entry module per page"] --> ui["ui/<br/>shared page pieces"]
    pages --> core
    ui --> core["core/<br/>rules and storage"]
    core --> data["data/<br/>seed data"]
```

| Layer   | May use the page (DOM)? | Purpose                                                                                                                                                        |
| ------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`  | No                      | Plain data: the 9 seed listings, the Northern Province towns and the dashboard's starting data.                                                                |
| `core`  | No                      | Business rules and saving: pricing, filters, NIC validation, publishing listings, booking requests. `storage.js` is the only file that touches `localStorage`. |
| `ui`    | Yes                     | Behaviour shared by several pages, such as the mobile menu, popups, the booking popup and the List an Asset form.                                              |
| `pages` | Yes                     | Starts one page: renders its content and connects the `ui` pieces it needs.                                                                                    |

Because `core` never touches the page, it can be tested quickly without a browser. The test suite requires 100% coverage of `core`.

### Core modules

| Module              | What it does                                                                                                          |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `storage.js`        | Reads and writes JSON in `localStorage` and never throws when storage is full or unavailable. Defines `STORAGE_KEYS`. |
| `listings.js`       | `listingsDatabase` (published listings first, then the seed listings), `findListing`, `publishListing`.               |
| `bookings.js`       | `addBookingRequest`: saves a request for the host dashboard.                                                          |
| `pricing.js`        | `calculateBookingCost`, `rentalDuration`, `hourlyRate`.                                                               |
| `validation.js`     | `isValidNic` for Sri Lankan NIC numbers.                                                                              |
| `locations.js`      | Finds a listing's town and district, and its map position.                                                            |
| `filters.js`        | `filterListings` and `sortListings` for search results.                                                               |
| `format.js`         | Text helpers: `escapeHtml`, `formatLkr`, date formats, `capitalize`.                                                  |
| `demo.js`           | `resetDemoData`: clears everything the demo saved.                                                                    |
| `festival-pause.js` | Starts and ends the dashboard's festival pause, which turns back on only the listings it paused.                      |

### UI modules

| Module                | Used on                     | What it does                                                                  |
| --------------------- | --------------------------- | ----------------------------------------------------------------------------- |
| `mobile-menu.js`      | Every page                  | Opens and closes the mobile navigation drawer.                                |
| `modals.js`           | Every page                  | Closing popups, and switching a popup between its form and success message.   |
| `area-select.js`      | Every page                  | Fills the location dropdowns with towns grouped by district.                  |
| `image-upload.js`     | Every page                  | Photo picker of the List an Asset form: drag and drop, previews, compression. |
| `list-asset-modal.js` | Every page                  | Opens the List an Asset popup and publishes the listing.                      |
| `booking-modal.js`    | Home, Browse Assets         | Quick "Book Now" popup with daily and hourly booking.                         |
| `listing-actions.js`  | Home, Browse Assets         | Wishlist hearts and Book Now buttons on listing cards.                        |
| `spinner.js`          | Every page                  | Busy state for buttons while a form is being "sent".                          |
| `rent-mode.js`        | Booking popup, details page | Highlights the selected daily or hourly button.                               |

## Pages

| Page               | Entry module           | Main features                                                                                |
| ------------------ | ---------------------- | -------------------------------------------------------------------------------------------- |
| `index.html`       | `pages/home.js`        | Hero search, category filters, featured listings, How it works, testimonials, booking popup. |
| `marketplace.html` | `pages/marketplace.js` | Search bar, sidebar filters (category, price, trust labels), sorting, grid and map views.    |
| `details.html`     | `pages/details.js`     | Gallery, specs, host profile, reviews, and a booking card that leads to checkout.            |
| `checkout.html`    | `pages/checkout.js`    | Cost summary, payment method choice, NIC check, confirmation screen.                         |
| `dashboard.html`   | `pages/dashboard.js`   | Stats, the host's listings, booking requests to approve or decline, earnings, notifications. |

### Links between pages

Pages pass information through the URL:

- **Details:** `details.html?id=<listing id>`. An unknown or missing id shows the first listing.
- **Checkout:** `checkout.html?id=…&name=…&phone=…&rentMode=daily&start=YYYY-MM-DD&end=YYYY-MM-DD` for daily bookings, or `…&rentMode=hourly&start=YYYY-MM-DD&time=HH:MM&hours=N` for hourly bookings. The details page builds this link. Missing values fall back to defaults: today, the next day, 09:00, 4 hours.

Saved data is shared through `localStorage`. A listing published on any page appears on every page, and a booking request sent from any page appears on the dashboard.

## How a page starts

Each page loads one module as its last element in `<body>`:

```html
<script type="module" src="src/js/pages/home.js"></script>
```

Module scripts run once the HTML has been parsed, so the entry module can use the page straight away. A typical entry module:

1. Fills the location dropdowns (`populateAreaSelects`).
2. Sets up the photo picker (`initImageUpload`). This must come **before** `initListAssetModal`: the photo picker's submit check has to run first so it can stop a listing without photos from being published.
3. Sets up the mobile menu, renders the page content and connects the popups.

The marketplace page also loads [Leaflet](https://leafletjs.com/) from a CDN as a classic script before the module. The module uses it through the global `L`. When Leaflet cannot load (offline), the map view shows a message instead.

## Main flows

### Publishing a listing

```mermaid
sequenceDiagram
    actor Owner
    participant Form as List an Asset popup
    participant Upload as image-upload.js
    participant Listings as core/listings.js
    participant Storage as localStorage

    Owner->>Form: Fills in the form and adds photos
    Form->>Upload: Submit
    Upload-->>Form: Stops the submit if there is no photo
    Form->>Upload: getListingImages()
    Upload-->>Form: Compressed photos (data URLs)
    Form->>Listings: publishListing(fields, photos)
    Listings->>Storage: Save under "userListings"
    Listings-->>Form: New listing (added to listingsDatabase)
    Form->>Form: Page re-renders and shows the success message
```

If the photos do not fit in storage, the listing is saved with one photo, and failing that with the category's placeholder photo. The dashboard adds listings published on other pages to "My Listings" the next time it opens.

### Booking a listing

```mermaid
sequenceDiagram
    actor Renter
    participant Page as Booking popup or checkout
    participant Pricing as core/pricing.js
    participant Bookings as core/bookings.js
    participant Dashboard as dashboard.html

    Renter->>Page: Chooses dates or hours
    Page->>Pricing: calculateBookingCost()
    Pricing-->>Page: Rental, 5% fee, deposit, total
    Renter->>Page: Sends the request
    Page->>Bookings: addBookingRequest()
    Bookings->>Bookings: Saves the request, adds 1 to pending, notifies the host
    Dashboard->>Bookings: Reads the saved requests when opened
    Renter-->>Dashboard: The host approves or declines
```

There are two ways to book:

- **Quick booking** from the "Book Now" popup on the home and Browse Assets pages.
- **Full checkout:** details page, then checkout, where the renter's NIC number is checked before the request is sent.

Network delays are simulated with short timers (1 to 1.8 seconds) so the loading states can be seen.

## Styling

- `src/css/styles.css` holds the design tokens (CSS custom properties such as `--primary-dark`) and every shared component style.
- `src/css/pages/*.css` holds styles used by one page only. Each page links `styles.css` first and its own stylesheet after it. The marketplace page loads Leaflet's stylesheet between the two.
- Fonts (Inter and Outfit) come from Google Fonts through an `@import` at the top of `styles.css`.

## External services

| Service               | Used for                             | Needed for                         |
| --------------------- | ------------------------------------ | ---------------------------------- |
| Google Fonts          | Inter and Outfit fonts               | Fonts (falls back to system fonts) |
| cdnjs (Leaflet 1.9.4) | The map library                      | Map view on Browse Assets          |
| OpenStreetMap tiles   | Map images                           | Map view on Browse Assets          |
| Unsplash              | Some gallery photos of seed listings | Those photos only                  |

Everything else works offline once the page is loaded.

## Deployment

The live demo is published with **GitHub Pages** from the root of the `main` branch, so every merge to `main` goes live. No build step runs: GitHub Pages serves the files as they are in the repository.

Browsers do not load ES modules from `file://` pages. Locally, serve the folder over HTTP with `npm start` or an editor extension such as Live Server.

## Limitations of the prototype

This is a demo, not a production app:

- **No backend or accounts.** The visitor is always signed in as the demo host, Shalini Alwis. Data stays in one browser.
- **Prices are worked out in the browser** and checkout values come from the URL, so a user could change them. A real app must calculate prices on a server.
- **Listing ids in the URL are trusted.** A real backend must check that the signed-in user may see each record.
- **Storage is small.** Browsers allow about 5 MB of `localStorage`, so only a few listings with photos fit.
- **Payments are not real.** The payment methods on checkout only show information.

Known bugs that are planned to be fixed are tracked in the project's pull requests and the [changelog](../CHANGELOG.md).
