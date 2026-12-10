// Host dashboard: stats, the host's listings, booking requests to approve or
// decline, earnings and notifications. All state is kept in localStorage.
//
// Demo note: a real app must check who is signed in and load the host's data
// from a backend that only returns records this host owns.

import {
  DEFAULT_BOOKING_REQUESTS,
  DEFAULT_COMPLETED_BOOKINGS,
  DEFAULT_HOST_LISTINGS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_STATS,
} from "../data/dashboard-seed.js";
import { requestUnit } from "../core/bookings.js";
import { resetDemoData } from "../core/demo.js";
import { endFestivalPause, isFestivalPauseOn, startFestivalPause } from "../core/festival-pause.js";
import { escapeHtml, formatLkr } from "../core/format.js";
import { loadUserListings } from "../core/listings.js";
import { STORAGE_KEYS, hasKey, readJSON, writeJSON } from "../core/storage.js";
import { populateAreaSelects } from "../ui/area-select.js";
import { initImageUpload } from "../ui/image-upload.js";
import { initListAssetModal } from "../ui/list-asset-modal.js";
import { initMobileMenu } from "../ui/mobile-menu.js";
import { initModalDismiss } from "../ui/modals.js";

const byId = (id) => document.getElementById(id);

// Saved state, or the seed data on the first visit
const hostListings = readJSON(STORAGE_KEYS.hostListings, DEFAULT_HOST_LISTINGS);
let bookingRequests = readJSON(STORAGE_KEYS.bookingRequests, DEFAULT_BOOKING_REQUESTS);
const completedBookings = readJSON(STORAGE_KEYS.completedBookings, DEFAULT_COMPLETED_BOOKINGS);
const stats = readJSON(STORAGE_KEYS.dashboardStats, DEFAULT_STATS);
const notifications = readJSON(STORAGE_KEYS.dashboardNotifications, DEFAULT_NOTIFICATIONS);

const save = {
  hostListings: () => writeJSON(STORAGE_KEYS.hostListings, hostListings),
  bookingRequests: () => writeJSON(STORAGE_KEYS.bookingRequests, bookingRequests),
  completedBookings: () => writeJSON(STORAGE_KEYS.completedBookings, completedBookings),
  stats: () => writeJSON(STORAGE_KEYS.dashboardStats, stats),
  notifications: () => writeJSON(STORAGE_KEYS.dashboardNotifications, notifications),
};

// Save the seed data on the first visit so later changes build on it
if (!hasKey(STORAGE_KEYS.hostListings)) save.hostListings();
if (!hasKey(STORAGE_KEYS.bookingRequests)) save.bookingRequests();
if (!hasKey(STORAGE_KEYS.completedBookings)) save.completedBookings();
if (!hasKey(STORAGE_KEYS.dashboardStats)) save.stats();
if (!hasKey(STORAGE_KEYS.dashboardNotifications)) save.notifications();

syncPublishedListings();

populateAreaSelects();
initImageUpload(); // before initListAssetModal, see image-upload.js
initMobileMenu();
renderStats();
renderListings();
renderRequests();
renderEarnings();
renderNotifications();
initListingActions();
initRequestActions();
initPeakSeasonToggle();
initModalDismiss();
initListAssetModal({ minDelay: 1500, onPublished: addHostListing });
initResetDemo();

function addNotification(time, text) {
  notifications.unshift({ time, text });
  save.notifications();
}

// The dashboard's summary of a listing
function toHostListing(listing) {
  return {
    id: listing.id,
    title: listing.title,
    category: listing.category,
    location: listing.location,
    price: listing.price,
    unit: listing.unit,
    status: "Active",
    earnings: 0,
    rating: listing.rating,
    reviews: listing.reviews,
    image: listing.image,
  };
}

// Listings published on the other pages belong to this host too
function syncPublishedListings() {
  const missing = loadUserListings().filter(
    (listing) => !hostListings.some((item) => item.id === listing.id),
  );
  if (missing.length === 0) return;

  // loadUserListings() is newest first; add oldest first so the newest ends up on top
  missing.reverse().forEach((listing) => {
    hostListings.unshift(toHostListing(listing));
    stats.totalListings += 1;
    notifications.unshift({ time: "Just now", text: `Published new listing: ${listing.title}` });
  });

  save.hostListings();
  save.stats();
  save.notifications();
}

// Called when the host publishes a listing from this page
function addHostListing(listing) {
  hostListings.unshift(toHostListing(listing));
  stats.totalListings += 1;
  save.hostListings();
  save.stats();
  addNotification("Just now", `Published new listing: ${listing.title}`);

  renderStats();
  renderListings();
  renderNotifications();
}

function renderStats() {
  byId("stat-total-listings").textContent = stats.totalListings;
  byId("stat-active-bookings").textContent = stats.activeBookings;
  byId("stat-monthly-earnings").textContent = formatLkr(stats.monthlyEarnings);
  byId("stat-pending-requests").textContent = stats.pendingRequests;
}

function renderListings() {
  const container = byId("listings-grid-container");
  if (!container) return;

  container.innerHTML = hostListings
    .map((item) => {
      const isPaused = item.status === "Paused";
      const statusClass = isPaused ? "badge-paused" : "badge-active";
      const actionBtnText = isPaused ? "Mark Available" : "Pause Listing";
      const actionBtnClass = isPaused ? "btn-outline" : "btn-secondary";

      return `
      <div class="dashboard-listing-card">
        <div class="card-img-wrapper">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" class="listing-thumb">
          <span class="status-badge ${statusClass}">${escapeHtml(item.status)}</span>
        </div>
        <div class="card-details">
          <h4 class="listing-card-title">${escapeHtml(item.title)}</h4>
          <p class="listing-card-address">${escapeHtml(item.location)}</p>
          <div class="listing-card-meta">
            <span>Rate: <strong>${formatLkr(item.price)} / ${escapeHtml(item.unit)}</strong></span>
            <span>Earnings: <strong>${formatLkr(item.earnings)}</strong></span>
          </div>
          <div class="listing-card-actions">
            <button class="btn btn-sm ${actionBtnClass}" data-action="toggle-status" data-id="${item.id}">${actionBtnText}</button>
            <button class="btn btn-sm btn-outline" data-action="edit" data-id="${item.id}">Edit</button>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

function toggleListingStatus(id) {
  const item = hostListings.find((l) => l.id === id);
  if (!item) return;

  if (item.status === "Active") {
    item.status = "Paused";
    addNotification("Just now", `Paused listing: ${item.title}`);
  } else {
    item.status = "Active";
    // Turned back on by hand, so ending the festival pause no longer concerns it
    delete item.pausedForFestival;
    addNotification("Just now", `Activated listing: ${item.title}`);
  }
  save.hostListings();
  renderListings();
  renderNotifications();
  renderPeakSeasonButton();
}

function editListing(id) {
  const item = hostListings.find((l) => l.id === id);
  if (item) alert(`Edit Listing Modal details for: "${item.title}" (Mock Simulation)`);
}

// The listing cards are re-rendered often, so one listener on the grid handles their buttons
function initListingActions() {
  byId("listings-grid-container")?.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;
    const id = parseInt(button.dataset.id);
    if (button.dataset.action === "toggle-status") toggleListingStatus(id);
    else if (button.dataset.action === "edit") editListing(id);
  });
}

function renderRequests() {
  const container = byId("requests-list-container");
  if (!container) return;

  if (bookingRequests.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: var(--text-light); font-size: 0.9rem;">
        No pending booking requests.
      </div>
    `;
    return;
  }

  container.innerHTML = bookingRequests
    .map((req) => {
      const unitName = `${requestUnit(req)}(s)`;
      return `
      <div class="request-item" id="request-item-${req.id}">
        <div class="request-item-details">
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; flex-wrap: wrap;">
            <span class="request-renter-avatar">${escapeHtml(req.renter.charAt(0))}</span>
            <strong class="request-renter-name">${escapeHtml(req.renter)}</strong>
            <span class="badge badge-teal" style="font-size: 0.65rem; padding: 0.1rem 0.4rem;">Pending Approval</span>
            <span class="badge" style="font-size: 0.65rem; padding: 0.1rem 0.4rem; background-color: rgba(20, 184, 166, 0.08); color: var(--accent-teal); font-weight: 700; border: 1px solid rgba(20, 184, 166, 0.2);">${req.renterNic ? `NIC Verified: ${escapeHtml(req.renterNic)}` : "NIC check pending"}</span>
          </div>
          <p class="request-asset-title">${escapeHtml(req.assetTitle)}</p>
          <p class="request-dates-range">${escapeHtml(req.dates)} (${escapeHtml(req.duration)} ${escapeHtml(unitName)})</p>
          <p class="request-total-price">Requested Rent Value: <strong>${formatLkr(req.price)}</strong></p>
        </div>
        <div class="request-item-actions">
          <button class="btn btn-sm btn-primary" data-action="approve" data-id="${req.id}">Approve</button>
          <button class="btn btn-sm btn-outline" style="color: #EF4444; border-color: #FCA5A5;" data-action="decline" data-id="${req.id}">Decline</button>
        </div>
      </div>
    `;
    })
    .join("");
}

function approveRequest(id) {
  const req = bookingRequests.find((r) => r.id === id);
  if (!req) return;

  stats.monthlyEarnings += req.price;
  stats.activeBookings += 1;
  stats.pendingRequests = Math.max(0, stats.pendingRequests - 1);
  addNotification("Just now", `Approved booking request from ${req.renter} for ${req.assetTitle}`);

  completedBookings.unshift({
    id: req.id,
    assetTitle: req.assetTitle,
    renter: req.renter,
    dates: req.rentMode === "hourly" ? `${req.dates} (${req.duration} hours)` : req.dates,
    amount: req.price,
    status: "Confirmed",
  });
  bookingRequests = bookingRequests.filter((r) => r.id !== id);

  save.bookingRequests();
  save.completedBookings();
  save.stats();

  renderStats();
  renderRequests();
  renderEarnings();
  renderNotifications();
}

function declineRequest(id) {
  const req = bookingRequests.find((r) => r.id === id);
  if (!req) return;

  stats.pendingRequests = Math.max(0, stats.pendingRequests - 1);
  addNotification("Just now", `Declined booking request from ${req.renter} for ${req.assetTitle}`);
  bookingRequests = bookingRequests.filter((r) => r.id !== id);

  save.bookingRequests();
  save.stats();

  renderStats();
  renderRequests();
  renderNotifications();
}

function initRequestActions() {
  byId("requests-list-container")?.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;
    const id = parseInt(button.dataset.id);
    if (button.dataset.action === "approve") approveRequest(id);
    else if (button.dataset.action === "decline") declineRequest(id);
  });
}

function renderEarnings() {
  const tbody = byId("earnings-tbody");
  if (!tbody) return;

  tbody.innerHTML = completedBookings
    .map((row) => {
      const statusClass = row.status === "Confirmed" ? "badge-confirmed" : "badge-paid";
      return `
      <tr>
        <td><strong>${escapeHtml(row.assetTitle)}</strong></td>
        <td>${escapeHtml(row.renter)}</td>
        <td>${escapeHtml(row.dates)}</td>
        <td><strong>${formatLkr(row.amount)}</strong></td>
        <td><span class="status-tag ${statusClass}">${escapeHtml(row.status)}</span></td>
      </tr>
    `;
    })
    .join("");
}

function renderNotifications() {
  const container = byId("notifications-container");
  if (!container) return;

  container.innerHTML = notifications
    .map(
      (n) => `
      <div class="notification-item">
        <span class="notification-time">${escapeHtml(n.time)}</span>
        <p class="notification-text">${escapeHtml(n.text)}</p>
      </div>
    `,
    )
    .join("");
}

// The button shows whether the festival pause is on, which is saved with the listings
function renderPeakSeasonButton() {
  const toggleBtn = byId("btn-toggle-peak-season");
  if (!toggleBtn) return;

  const isOn = isFestivalPauseOn(hostListings);
  toggleBtn.classList.toggle("active", isOn);
  if (isOn) {
    toggleBtn.textContent = "Peak Mode Active (Listings Paused)";
    toggleBtn.style.backgroundColor = "#EF4444";
    toggleBtn.style.color = "white";
  } else {
    toggleBtn.textContent = "Activate Nallur Festival Pause";
    toggleBtn.style.backgroundColor = "var(--accent-teal-light)";
    toggleBtn.style.color = "var(--accent-teal)";
  }
}

// "Nallur Festival Pause": pauses every active listing during the festival week, see
// core/festival-pause.js
function initPeakSeasonToggle() {
  const toggleBtn = byId("btn-toggle-peak-season");
  if (!toggleBtn) return;

  renderPeakSeasonButton();
  toggleBtn.addEventListener("click", () => {
    if (isFestivalPauseOn(hostListings)) {
      endFestivalPause(hostListings);
      addNotification("Just now", "Peak season emergency pause deactivated. Listings restored");
    } else if (startFestivalPause(hostListings) > 0) {
      addNotification("Just now", "Peak season emergency pause activated for Nallur festival week");
    } else {
      addNotification("Just now", "No active listings to pause for Nallur festival week");
    }
    save.hostListings();
    renderListings();
    renderNotifications();
    renderPeakSeasonButton();
  });
}

// Clears everything saved during a demo run and reloads with the seed data
function initResetDemo() {
  byId("btn-reset-demo")?.addEventListener("click", () => {
    if (
      !confirm("Reset the demo? This removes listings and booking requests made in this browser.")
    ) {
      return;
    }
    resetDemoData();
    window.location.reload();
  });
}
