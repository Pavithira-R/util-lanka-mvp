// Small wrapper around localStorage. Every piece of saved demo state goes through
// these helpers, so a full or disabled storage never breaks a page.

export const STORAGE_KEYS = Object.freeze({
  userListings: "userListings",
  hostListings: "hostListings",
  bookingRequests: "bookingRequests",
  completedBookings: "completedBookings",
  dashboardStats: "dashboardStats",
  dashboardNotifications: "dashboardNotifications",
});

/**
 * Reads a JSON value. Returns a copy of `fallback` when nothing is saved,
 * the saved value is not valid JSON, or storage is unavailable.
 */
export function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

/** Saves a value as JSON. Returns false when storage is full or unavailable. */
export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Returns true when a value has been saved under `key`. */
export function hasKey(key) {
  try {
    return localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

/** Removes the given keys, ignoring storage errors. */
export function removeKeys(keys) {
  keys.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // Storage unavailable: nothing to clear
    }
  });
}
