// All listings shown on the site: the ones published in this browser first,
// then the seed listings.

import { BASE_LISTINGS, CATEGORY_PLACEHOLDER_IMAGES } from "../data/listings.js";
import { STORAGE_KEYS, readJSON, writeJSON } from "./storage.js";

// Hourly rates for new listings assume an 8-hour working day and a 30-day month
const WORK_HOURS_PER_DAY = 8;
const WORK_HOURS_PER_MONTH = 30 * WORK_HOURS_PER_DAY;

/** Listings published in this browser, newest first. */
export function loadUserListings() {
  return readJSON(STORAGE_KEYS.userListings, []);
}

/** Saves the user's listings. Returns false when they do not fit in storage. */
export function saveUserListings(listings) {
  return writeJSON(STORAGE_KEYS.userListings, listings);
}

/** Every listing on the site. New listings are added to the start. */
export const listingsDatabase = [...loadUserListings(), ...BASE_LISTINGS];

/** Finds a listing by id. */
export function findListing(id) {
  return listingsDatabase.find((item) => item.id === id);
}

/** The next free listing id. */
export function nextListingId(listings = listingsDatabase) {
  return Math.max(0, ...listings.map((item) => item.id)) + 1;
}

/** Hourly rate for a new listing priced per hour, day or month. */
export function defaultHourlyRate(price, unit) {
  if (unit === "hour") return price;
  const hours = unit === "month" ? WORK_HOURS_PER_MONTH : WORK_HOURS_PER_DAY;
  return Math.max(1, Math.round(price / hours));
}

/**
 * Builds a listing from the "List an Asset" form. `images` are data URLs of the
 * uploaded photos. The demo is signed in as the first seed listing's host.
 */
export function createListing(
  { title, category, location, price, unit, description },
  images,
  { id, now = new Date() },
) {
  return {
    id,
    title,
    category,
    location,
    price,
    priceHourly: defaultHourlyRate(price, unit),
    unit,
    rating: 5.0,
    reviews: 0,
    specs: { size: "Standard size", availability: "Immediate" },
    image:
      images[0] || CATEGORY_PLACEHOLDER_IMAGES[category] || CATEGORY_PLACEHOLDER_IMAGES.kitchens,
    images,
    description,
    labels: ["Available Today", "New Listing"],
    host: { ...BASE_LISTINGS[0].host },
    reviewsList: [],
    createdAt: now.toISOString(),
  };
}

/**
 * Creates a listing, saves it and adds it to the start of `listingsDatabase`.
 * Photos take most of the space, so when storage is full the listing is saved
 * with one photo, and failing that with the category's placeholder photo.
 */
export function publishListing(fields, images = []) {
  const listing = createListing(fields, images, { id: nextListingId() });

  const saved = loadUserListings();
  if (
    !saveUserListings([listing, ...saved]) &&
    !saveUserListings([{ ...listing, images: images.slice(0, 1) }, ...saved])
  ) {
    saveUserListings([
      { ...listing, images: [], image: CATEGORY_PLACEHOLDER_IMAGES[fields.category] },
      ...saved,
    ]);
  }

  listingsDatabase.unshift(listing);
  return listing;
}
