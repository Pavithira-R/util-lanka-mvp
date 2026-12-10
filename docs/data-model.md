# Data model

The demo has no database. Its data comes from two places:

- **Seed data** in `src/js/data/`, which ships with the site.
- **Saved data** in the browser's `localStorage`, which records what the visitor does: published listings, booking requests and dashboard changes.

All access to `localStorage` goes through `src/js/core/storage.js`. Values are stored as JSON.

## Storage keys

| Key                      | Contents                                                             | Written by                         | Read by                                |
| ------------------------ | -------------------------------------------------------------------- | ---------------------------------- | -------------------------------------- |
| `userListings`           | [Listings](#listing) published in this browser, newest first         | List an Asset form (every page)    | Every page, through `listingsDatabase` |
| `hostListings`           | The dashboard's [host listings](#host-listing)                       | Dashboard                          | Dashboard                              |
| `bookingRequests`        | Pending [booking requests](#booking-request)                         | Booking popup, checkout, dashboard | Dashboard                              |
| `completedBookings`      | Rows of the earnings table ([completed booking](#completed-booking)) | Dashboard (approving a request)    | Dashboard                              |
| `dashboardStats`         | The four [dashboard stats](#dashboard-stats)                         | Booking popup, checkout, dashboard | Dashboard                              |
| `dashboardNotifications` | [Notifications](#notification), newest first                         | Booking popup, checkout, dashboard | Dashboard                              |

The keys are defined once, in `STORAGE_KEYS` in `core/storage.js`.

### Seed data and reset

Until a key is saved, the code uses the matching seed data from `src/js/data/dashboard-seed.js`. The dashboard saves all five of its keys on the first visit, so later changes build on the seed data.

A saved value is used as long as it is valid JSON and not `null`. An empty list (`[]`) counts as saved, so once the host has handled every request, the seed requests do not come back.

**Reset Demo Data** on the dashboard removes all six keys (`resetDemoData` in `core/demo.js`) and reloads the page, which brings back the seed data. Other keys in `localStorage` are left alone.

What is **not** saved: the wishlist hearts and filter choices. These reset when the page reloads.

## Listing

A listing shown in the marketplace. The 9 seed listings are in `src/js/data/listings.js`. Listings published with the List an Asset form are built by `createListing` in `core/listings.js`.

| Field         | Type     | Example                                        | Notes                                                                                                                   |
| ------------- | -------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `id`          | number   | `2`                                            | Unique. Seed listings use 1–9, and new listings take the next free number.                                              |
| `title`       | string   | `"Suzuki Every Mini Van (Dual A/C)"`           |                                                                                                                         |
| `category`    | string   | `"vehicles"`                                   | One of `kitchens`, `vehicles`, `equipment`, `storage`, `parking`.                                                       |
| `location`    | string   | `"No. 15, Kokuvil East, Jaffna"`               | The last part, after the final comma, must be a known [town](#towns-and-areas) for location search and the map to work. |
| `price`       | number   | `6500`                                         | In LKR, per `unit`.                                                                                                     |
| `priceHourly` | number   | `800`                                          | In LKR. Optional: when missing, the hourly rate is `price / 8`, rounded.                                                |
| `unit`        | string   | `"day"`                                        | Billing unit: `hour`, `day` or `month`.                                                                                 |
| `rating`      | number   | `4.8`                                          | Average review score out of 5.                                                                                          |
| `reviews`     | number   | `18`                                           | Number of reviews.                                                                                                      |
| `specs`       | object   | `{ size: "500kg Payload", fuel: "Petrol" }`    | Free-form details. Listing cards show the first two.                                                                    |
| `image`       | string   | `"assets/Suzuki Every Mini Van (Dual AC).jpg"` | Main photo: a path, a URL, or a data URL for uploaded photos.                                                           |
| `images`      | string[] |                                                | Gallery photos. With fewer than three, the details page repeats them.                                                   |
| `description` | string   |                                                | Searched by the keyword filter, together with `title`.                                                                  |
| `labels`      | string[] | `["Verified Owner"]`                           | Trust labels: `Available Today`, `Verified Owner`, `Most Booked`, `Community Trusted`, `New Listing`.                   |
| `host`        | object   |                                                | `name`, `joined`, `responseRate`, `responseTime`, `avatar` (initial), `phone`, `email`.                                 |
| `reviewsList` | object[] |                                                | Each review has `author`, `rating`, `date`, `comment`.                                                                  |
| `createdAt`   | string   | `"2026-12-09T08:30:00.000Z"`                   | Published listings only: ISO date and time.                                                                             |

A published listing always gets the rating `5`, no reviews, the labels `Available Today` and `New Listing`, a copy of the demo host (the host of listing 1), and the specs `{ size: "Standard size", availability: "Immediate" }`. Its hourly price is the price itself for hourly listings, the daily price divided by 8, or the monthly price divided by 240 (never below LKR 1).

### Photos of published listings

The List an Asset form accepts 1 to 3 PNG or JPEG photos of at most 5 MB each. Before saving, each photo is scaled down to at most 900 pixels on its longest side and stored as a JPEG data URL. If the listing does not fit in storage, it is saved with only the first photo, and failing that with the category's placeholder photo (`CATEGORY_PLACEHOLDER_IMAGES`).

## Host listing

A shorter copy of a listing, used for "My Listings" on the dashboard. Saved under `hostListings`.

| Field                                                                                | Notes                                                                                                                          |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `id`, `title`, `category`, `location`, `price`, `unit`, `rating`, `reviews`, `image` | Copied from the listing.                                                                                                       |
| `status`                                                                             | `"Active"` or `"Paused"`.                                                                                                      |
| `pausedForFestival`                                                                  | `true` on listings paused by the festival pause. Ending the pause turns these back on and removes the flag. Missing otherwise. |
| `earnings`                                                                           | Total earned in LKR. New listings start at 0.                                                                                  |

The festival pause on the dashboard is on while any listing has `pausedForFestival`, so it is saved with the listings. Listings the host paused themselves stay paused when it ends.

## Booking request

A renter's request, waiting for the host. Created by `addBookingRequest` in `core/bookings.js` and saved under `bookingRequests`, newest first.

| Field         | Type   | Example                         | Notes                                                                                                                                                                                  |
| ------------- | ------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`          | number | `104`                           | One more than the highest id saved. Never below 101.                                                                                                                                   |
| `renter`      | string | `"Test Renter"`                 |                                                                                                                                                                                        |
| `renterNic`   | string | `"951234567V"`                  | Empty for quick bookings, which do not ask for a NIC number.                                                                                                                           |
| `renterPhone` | string | `"0771234567"`                  | May be empty.                                                                                                                                                                          |
| `assetId`     | number | `2`                             | The listing's id.                                                                                                                                                                      |
| `assetTitle`  | string | `"Mini Van"`                    |                                                                                                                                                                                        |
| `dates`       | string | `"Jun 18, 2026 - Jun 20, 2026"` | Text as shown to the user, not a date value.                                                                                                                                           |
| `duration`    | number | `2`                             | Counted in `unit`.                                                                                                                                                                     |
| `unit`        | string | `"day"`                         | `hour` for hourly bookings, otherwise the listing's unit: `hour`, `day` or `month`. Requests saved without it count as `hour` for hourly bookings and `day` otherwise (`requestUnit`). |
| `price`       | number | `13000`                         | The rental amount in LKR, without the fee and deposit.                                                                                                                                 |
| `status`      | string | `"Pending"`                     |                                                                                                                                                                                        |
| `rentMode`    | string | `"daily"`                       | `daily` or `hourly`.                                                                                                                                                                   |

Adding a request also adds 1 to `pendingRequests` in the stats and puts a "New booking request from …" notification first.

When the host **approves** a request, it is removed from `bookingRequests`, a [completed booking](#completed-booking) with the status `Confirmed` is added, and the stats change: earnings go up by the price, active bookings by 1, and pending requests go down by 1. **Declining** removes the request and lowers the pending count.

## Completed booking

A row of the dashboard's earnings table. Saved under `completedBookings`.

| Field        | Notes                                                      |
| ------------ | ---------------------------------------------------------- |
| `id`         | The booking request's id, or 201–212 for the seed rows.    |
| `assetTitle` | Listing title.                                             |
| `renter`     | Renter's name.                                             |
| `dates`      | Text as shown in the table.                                |
| `amount`     | LKR.                                                       |
| `status`     | `"Paid"` (seed rows) or `"Confirmed"` (approved requests). |

## Dashboard stats

Saved under `dashboardStats`.

| Field             | Seed value | Changes when                                                      |
| ----------------- | ---------- | ----------------------------------------------------------------- |
| `totalListings`   | 4          | A listing is published (+1).                                      |
| `activeBookings`  | 2          | A request is approved (+1).                                       |
| `monthlyEarnings` | 24500      | A request is approved (+ its price).                              |
| `pendingRequests` | 3          | A request is sent (+1), approved or declined (−1, never below 0). |

## Notification

Saved under `dashboardNotifications`, newest first: `{ "time": "Just now", "text": "…" }`. The time is display text.

## Towns and areas

`src/js/data/towns.js` lists the towns used for location search and the map, with the coordinates of each town centre:

| District    | Towns                                                  |
| ----------- | ------------------------------------------------------ |
| Jaffna      | Jaffna, Nallur, Chunnakam, Chavakachcheri, Point Pedro |
| Kilinochchi | Kilinochchi                                            |
| Mannar      | Mannar                                                 |
| Mullaitivu  | Mullaitivu                                             |
| Vavuniya    | Vavuniya                                               |

Location search dropdowns use these values:

| Value               | Meaning                          |
| ------------------- | -------------------------------- |
| `""`                | Anywhere.                        |
| `"district:Jaffna"` | Any town in the Jaffna District. |
| `"town:Nallur"`     | Nallur only.                     |

The List an Asset form uses plain town names (`"Nallur"`) as the location of a new listing.

On the map, each listing is placed near its town centre and moved slightly by its id, so listings in the same town do not cover each other. Listings in unknown towns are placed near Jaffna.

## Pricing

Booking costs are calculated by `calculateBookingCost` in `core/pricing.js`, the same way everywhere.

| Part               | Daily booking                        | Hourly booking                        |
| ------------------ | ------------------------------------ | ------------------------------------- |
| Rate               | `price` per listing unit             | `priceHourly`, or `price / 8` rounded |
| Rental             | rate × number of units               | rate × number of hours                |
| Platform fee       | 5% of the rental, rounded            | 5% of the rental, rounded             |
| Refundable deposit | 50% of **one unit's** price, rounded | 50% of the **whole rental**, rounded  |
| Total              | rental + fee + deposit               | rental + fee + deposit                |

**Duration** for daily bookings (`rentalDuration`) is counted between the start and end dates: in calendar months for monthly listings, in days for daily listings, and in hours for hourly listings, at 8 working hours per day (3 days is 24 hours). It is always at least 1.

Example: the mini van (LKR 6,500 a day, LKR 800 an hour).

| Booking | Rental     | Fee     | Deposit   | Total      |
| ------- | ---------- | ------- | --------- | ---------- |
| 3 days  | LKR 19,500 | LKR 975 | LKR 3,250 | LKR 23,725 |
| 5 hours | LKR 4,000  | LKR 200 | LKR 2,000 | LKR 6,200  |

## NIC numbers

Checkout accepts a Sri Lankan National Identity Card number in either format (`isValidNic` in `core/validation.js`):

- **Old:** 9 digits followed by `V` or `X`, in any case, for example `951234567V`.
- **New:** 12 digits, for example `199512345678`.

Only the format is checked. The number is not verified against any register.
