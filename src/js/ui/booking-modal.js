// The quick "Book Now" popup on the home and marketplace pages. A booking can be
// daily (the listing's own unit) or hourly; the request is sent to the host dashboard.

import { addBookingRequest } from "../core/bookings.js";
import { capitalize, formatLkr, formatLongDate, todayISO } from "../core/format.js";
import { findListing } from "../core/listings.js";
import { calculateBookingCost, hourlyRate } from "../core/pricing.js";
import { showModalForm, showModalSuccess } from "./modals.js";
import { highlightRentModeButton } from "./rent-mode.js";
import { showButtonSpinner } from "./spinner.js";

const byId = (id) => document.getElementById(id);

let currentListing = null;
let rentMode = "daily";

function rateText(listing, mode) {
  return mode === "hourly"
    ? `${formatLkr(hourlyRate(listing))} / hour`
    : `${formatLkr(listing.price)} / ${listing.unit}`;
}

function currentDuration() {
  const input = rentMode === "hourly" ? byId("booking-rent-hours") : byId("booking-duration");
  return parseInt(input.value) || 1;
}

// Only the visible inputs may be required: a hidden required input blocks the form
function setRequiredInputs(mode) {
  document
    .querySelectorAll("#modal-booking-daily-inputs input")
    .forEach((input) => (input.required = mode === "daily"));
  document
    .querySelectorAll("#modal-booking-hourly-inputs input")
    .forEach((input) => (input.required = mode === "hourly"));
}

function showRentMode(mode) {
  const dailyBtn = byId("modal-btn-rent-daily");
  const hourlyBtn = byId("modal-btn-rent-hourly");
  if (!dailyBtn || !hourlyBtn) return;

  if (mode === "daily") highlightRentModeButton(dailyBtn, hourlyBtn);
  else highlightRentModeButton(hourlyBtn, dailyBtn);

  const dailyInputs = byId("modal-booking-daily-inputs");
  const hourlyInputs = byId("modal-booking-hourly-inputs");
  if (dailyInputs) dailyInputs.style.display = mode === "daily" ? "flex" : "none";
  if (hourlyInputs) hourlyInputs.style.display = mode === "daily" ? "none" : "block";
  setRequiredInputs(mode);
}

function updateSummary() {
  const listing = currentListing;
  const duration = currentDuration();
  const cost = calculateBookingCost(listing, rentMode, duration);
  const unit = rentMode === "hourly" ? "hour" : listing.unit;

  byId("summary-base-rate").innerHTML = `${formatLkr(cost.rate)} &times; ${duration} ${unit}(s)`;
  byId("summary-base-total").textContent = formatLkr(cost.baseCost);
  byId("summary-platform-fee").textContent = formatLkr(cost.platformFee);
  byId("summary-deposit").textContent = formatLkr(cost.deposit);
  byId("summary-grand-total").textContent = formatLkr(cost.grandTotal);
}

function switchRentMode(mode) {
  rentMode = mode;
  showRentMode(mode);
  if (currentListing) {
    byId("booking-asset-rate").textContent = rateText(currentListing, mode);
    updateSummary();
  }
}

// Saves the request for the host. Must run before the form is reset.
function sendBookingRequest() {
  const duration = currentDuration();
  const dates =
    rentMode === "hourly"
      ? `${formatLongDate(byId("booking-rent-date").value)} at ${byId("booking-rent-time").value}`
      : `From ${formatLongDate(byId("booking-start-date").value)}`;

  addBookingRequest({
    renter: byId("booking-user-name").value.trim(),
    renterPhone: byId("booking-user-contact").value.trim(),
    asset: currentListing,
    dates,
    duration,
    price: calculateBookingCost(currentListing, rentMode, duration).baseCost,
    rentMode,
  });
}

function successMessage() {
  if (rentMode !== "hourly") {
    return "Your request has been sent to the host. We have held the booking slot temporarily.";
  }
  const date = byId("booking-rent-date").value;
  const time = byId("booking-rent-time").value;
  const hours = byId("booking-rent-hours").value;
  return `Your hourly request has been sent to the host. We have held the hourly slot on ${date} at ${time} for ${hours} hours.`;
}

/** Opens the popup for a listing, starting in daily mode. */
export function openBookingModal(listingId) {
  const listing = findListing(listingId);
  if (!listing) return;

  currentListing = listing;
  rentMode = "daily";
  showRentMode("daily");

  byId("booking-asset-title").textContent = listing.title;
  byId("booking-asset-rate").textContent = rateText(listing, "daily");
  byId("booking-duration-label").textContent = `Number of ${capitalize(listing.unit)}s`;
  byId("booking-duration").value = 1;
  updateSummary();

  const modal = byId("booking-modal");
  showModalForm(modal, byId("booking-form-content"), byId("booking-success-content"));
  modal.classList.add("active");
}

/**
 * Sets up the popup's controls. `loadingLabel` is shown on the submit button
 * while the request is being "sent".
 */
export function initBookingModal({ loadingLabel }) {
  const dailyBtn = byId("modal-btn-rent-daily");
  const hourlyBtn = byId("modal-btn-rent-hourly");
  if (dailyBtn && hourlyBtn) {
    dailyBtn.addEventListener("click", () => switchRentMode("daily"));
    hourlyBtn.addEventListener("click", () => switchRentMode("hourly"));
  }

  const refresh = () => {
    if (currentListing) updateSummary();
  };

  const rentDate = byId("booking-rent-date");
  if (rentDate) {
    rentDate.value = todayISO();
    rentDate.min = todayISO();
    rentDate.addEventListener("change", refresh);
  }
  byId("booking-rent-time")?.addEventListener("change", refresh);
  const rentHours = byId("booking-rent-hours");
  if (rentHours) {
    rentHours.addEventListener("input", refresh);
    rentHours.addEventListener("change", refresh);
  }
  byId("booking-duration")?.addEventListener("input", refresh);

  const bookingForm = byId("modal-booking-form");
  if (!bookingForm) return;

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const restoreButton = showButtonSpinner(
      bookingForm.querySelector("button[type='submit']"),
      loadingLabel,
    );

    // Pretend to contact the server
    setTimeout(() => {
      sendBookingRequest();

      showModalSuccess(
        byId("booking-modal"),
        byId("booking-form-content"),
        byId("booking-success-content"),
      );
      const refCode = "UTL-" + Math.floor(100000 + Math.random() * 900000);
      byId("booking-ref-code").innerHTML = `<strong>Reference ID:</strong> ${refCode}`;

      const message = document.querySelector("#booking-success-content .success-illustration p");
      if (message) message.textContent = successMessage();

      restoreButton();
      bookingForm.reset();
    }, 1800);
  });
}
