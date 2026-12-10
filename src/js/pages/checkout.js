// Checkout page: booking details from the URL (sent by the details page), a cost
// summary, payment method choice and an NIC check before the request is sent.
//
// Demo note: a real app must work out prices and fees on the server. Anything
// calculated in the browser or read from the URL can be changed by the user.

import { addBookingRequest } from "../core/bookings.js";
import { formatLkr, formatShortDate, todayISO } from "../core/format.js";
import { findListing, listingsDatabase } from "../core/listings.js";
import { calculateBookingCost, rentalDuration } from "../core/pricing.js";
import { isValidNic } from "../core/validation.js";
import { populateAreaSelects } from "../ui/area-select.js";
import { initImageUpload } from "../ui/image-upload.js";
import { initListAssetModal } from "../ui/list-asset-modal.js";
import { initMobileMenu } from "../ui/mobile-menu.js";
import { initModalDismiss } from "../ui/modals.js";
import { showButtonSpinner } from "../ui/spinner.js";

const byId = (id) => document.getElementById(id);

// Contact details shown when a listing has no host of its own
const DEFAULT_HOST = {
  name: "Shalini Alwis",
  phone: "+94 77 987 6543",
  email: "shalini.a@utillanka.lk",
};

let currentAsset = null;
let currentDuration = 1;
let rentMode = "daily";

populateAreaSelects();
initImageUpload(); // before initListAssetModal, see image-upload.js
initMobileMenu();
loadCheckoutDetails();
initPaymentSelection();
initFormSubmit();
initModalDismiss();
initListAssetModal({ minDelay: 1500 });

function loadCheckoutDetails() {
  const params = new URLSearchParams(window.location.search);
  const assetId = parseInt(params.get("id")) || 1;
  const start = params.get("start") || todayISO();
  rentMode = params.get("rentMode") || "daily";

  // The end date defaults to the day after the start
  let end = params.get("end");
  if (!end) {
    const nextDay = new Date(start);
    nextDay.setDate(nextDay.getDate() + 1);
    end = nextDay.toISOString().split("T")[0];
  }

  currentAsset = findListing(assetId) || listingsDatabase[0];

  if (rentMode === "daily") {
    byId("checkout-daily-schedule").style.display = "grid";
    byId("checkout-hourly-schedule").style.display = "none";
    byId("checkout-start-date").value = start;
    byId("checkout-end-date").value = end;
    byId("checkout-start-date").min = todayISO();
    byId("checkout-end-date").min = start;
  } else {
    byId("checkout-daily-schedule").style.display = "none";
    byId("checkout-hourly-schedule").style.display = "block";
    byId("checkout-rent-date").value = start;
    byId("checkout-rent-date").min = todayISO();
    byId("checkout-rent-time").value = params.get("time") || "09:00";
    byId("checkout-rent-hours").value = parseInt(params.get("hours")) || 4;
  }

  byId("user-name").value = params.get("name") || "";
  byId("user-phone").value = params.get("phone") || "";
  byId("user-nic").value = params.get("nic") || "";

  byId("summary-img").src = currentAsset.image;
  byId("summary-img").alt = currentAsset.title;
  byId("summary-title").textContent = currentAsset.title;
  byId("summary-address").textContent = currentAsset.location;
  byId("summary-rating").textContent = currentAsset.rating.toFixed(2);
  byId("summary-reviews").textContent = `(${currentAsset.reviews} reviews)`;

  // The end date can't be before the start date
  const startInput = byId("checkout-start-date");
  const endInput = byId("checkout-end-date");
  startInput.addEventListener("change", () => {
    endInput.min = startInput.value;
    if (endInput.value < startInput.value) endInput.value = startInput.value;
    recalculateTotals();
  });
  endInput.addEventListener("change", recalculateTotals);

  byId("checkout-rent-date").addEventListener("change", recalculateTotals);
  byId("checkout-rent-time").addEventListener("change", recalculateTotals);
  byId("checkout-rent-hours").addEventListener("input", recalculateTotals);
  byId("checkout-rent-hours").addEventListener("change", recalculateTotals);

  recalculateTotals();
}

// The booking dates as shown to the user, e.g. "Jun 18, 2026 - Jun 20, 2026"
function datesText() {
  if (rentMode === "daily") {
    return `${formatShortDate(byId("checkout-start-date").value)} - ${formatShortDate(byId("checkout-end-date").value)}`;
  }
  return `${formatShortDate(byId("checkout-rent-date").value)} at ${byId("checkout-rent-time").value}`;
}

function durationText() {
  return `${currentDuration} ${rentMode === "daily" ? currentAsset.unit : "hour"}(s)`;
}

function recalculateTotals() {
  if (!currentAsset) return;

  currentDuration =
    rentMode === "daily"
      ? rentalDuration(
          byId("checkout-start-date").value,
          byId("checkout-end-date").value,
          currentAsset.unit,
        )
      : parseInt(byId("checkout-rent-hours").value) || 1;

  const cost = calculateBookingCost(currentAsset, rentMode, currentDuration);

  byId("summary-dates-label").textContent = datesText();
  byId("summary-duration-label").textContent = durationText();
  byId("price-item-label").innerHTML = `${formatLkr(cost.rate)} &times; ${durationText()}`;
  byId("price-item-total").textContent = formatLkr(cost.baseCost);
  byId("platform-fee-total").textContent = formatLkr(cost.platformFee);
  byId("deposit-total").textContent = formatLkr(cost.deposit);
  byId("grand-total-amount").textContent = formatLkr(cost.grandTotal);
}

// Payment method cards: show the details block of the selected method
function initPaymentSelection() {
  const payCards = document.querySelectorAll(".payment-card");
  const infoBlocks = document.querySelectorAll(".payment-info-block");

  payCards.forEach((card) => {
    card.addEventListener("click", () => {
      payCards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      infoBlocks.forEach((block) => (block.style.display = "none"));
      byId(`info-${card.getAttribute("data-method")}`).style.display = "block";
    });
  });
}

function showConfirmation(nic) {
  const refCode = "UTL-" + Math.floor(100000 + Math.random() * 900000);
  const host = currentAsset.host || DEFAULT_HOST;

  byId("main-checkout-section").style.display = "none";
  byId("success-ref-code").innerHTML = `<strong>Reference ID:</strong> ${refCode}`;
  byId("success-owner-name").textContent = host.name;
  byId("success-owner-phone").textContent = `Phone: ${host.phone}`;
  byId("success-owner-email").textContent = `Email: ${host.email}`;
  byId("success-summary-title").textContent = currentAsset.title;
  byId("success-summary-address").textContent = currentAsset.location;
  byId("success-summary-nic").textContent = nic;
  byId("success-summary-duration").textContent = durationText();
  byId("success-summary-dates").textContent = datesText();
  byId("success-confirmation-section").style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function initFormSubmit() {
  const form = byId("checkout-booking-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = byId("user-name").value.trim();
    const phone = byId("user-phone").value.trim();
    const nic = byId("user-nic").value.trim();

    if (!isValidNic(nic)) {
      alert(
        "Verification Failed: Please enter a valid Sri Lankan National Identity Card (NIC) number.\n\nAllowed formats:\n- Old: 9 digits followed by 'V' or 'X' (e.g. 951234567V)\n- New: 12 digits (e.g. 199512345678)",
      );
      byId("user-nic").focus();
      return;
    }

    const restoreButton = showButtonSpinner(
      byId("btn-confirm-booking"),
      "Sending Confirmation Request...",
      { inline: true },
    );

    // Pretend to contact the server
    setTimeout(() => {
      showConfirmation(nic);

      // Send the request to the host dashboard
      addBookingRequest({
        renter: name,
        renterNic: nic,
        renterPhone: phone,
        asset: currentAsset,
        dates: datesText(),
        duration: currentDuration,
        price: calculateBookingCost(currentAsset, rentMode, currentDuration).baseCost,
        rentMode,
      });

      restoreButton();
    }, 1500);
  });
}
