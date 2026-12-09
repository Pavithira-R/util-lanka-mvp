// Booking requests sent by renters. They are saved in localStorage and shown
// under "Pending Booking Requests" on the host dashboard.

import {
  DEFAULT_BOOKING_REQUESTS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_STATS,
} from "../data/dashboard-seed.js";
import { STORAGE_KEYS, readJSON, writeJSON } from "./storage.js";

// Request ids start after the seed requests (101-103)
const FIRST_REQUEST_ID = 100;

/** Saves a renter's booking request for the host and returns it. */
export function addBookingRequest({
  renter,
  renterNic,
  renterPhone,
  asset,
  dates,
  duration,
  price,
  rentMode,
}) {
  const requests = readJSON(STORAGE_KEYS.bookingRequests, DEFAULT_BOOKING_REQUESTS);
  const stats = readJSON(STORAGE_KEYS.dashboardStats, DEFAULT_STATS);
  const notifications = readJSON(STORAGE_KEYS.dashboardNotifications, DEFAULT_NOTIFICATIONS);

  const request = {
    id: Math.max(FIRST_REQUEST_ID, ...requests.map((r) => r.id)) + 1,
    renter,
    renterNic: renterNic || "",
    renterPhone: renterPhone || "",
    assetId: asset.id,
    assetTitle: asset.title,
    dates,
    duration,
    price,
    status: "Pending",
    rentMode,
  };

  requests.unshift(request);
  stats.pendingRequests += 1;
  notifications.unshift({
    time: "Just now",
    text: `New booking request from ${renter} for ${asset.title}`,
  });

  const saved =
    writeJSON(STORAGE_KEYS.bookingRequests, requests) &&
    writeJSON(STORAGE_KEYS.dashboardStats, stats) &&
    writeJSON(STORAGE_KEYS.dashboardNotifications, notifications);
  if (!saved) console.error("Local storage error: the booking request could not be saved");

  return request;
}
