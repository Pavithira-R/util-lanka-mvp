// Listing details page (details.html?id=<listing id>): photos, specs, host,
// reviews and a booking card that sends the renter on to checkout.
//
// Demo note: a real app must not trust ids from the URL. A backend has to check
// that the signed-in user may see each record it returns.

import { capitalize, escapeHtml, formatLkr, todayISO } from "../core/format.js";
import { findListing, listingsDatabase } from "../core/listings.js";
import { calculateBookingCost, hourlyRate, rentalDuration } from "../core/pricing.js";
import { populateAreaSelects } from "../ui/area-select.js";
import { initImageUpload } from "../ui/image-upload.js";
import { initListAssetModal } from "../ui/list-asset-modal.js";
import { initMobileMenu } from "../ui/mobile-menu.js";
import { initModalDismiss } from "../ui/modals.js";
import { highlightRentModeButton } from "../ui/rent-mode.js";
import { showButtonSpinner } from "../ui/spinner.js";

const byId = (id) => document.getElementById(id);

// Shown for listings without their own host, gallery photos or reviews
const DEFAULT_HOST = {
  name: "Shalini Alwis",
  joined: "Joined Oct 2025",
  responseRate: "100%",
  responseTime: "under 15 mins",
  avatar: "S",
};
const DEFAULT_THUMBNAILS = [
  "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?auto=format&fit=crop&w=600&q=80",
];
const DEFAULT_REVIEWS = [
  {
    author: "Thilak S.",
    rating: 5,
    date: "May 2026",
    comment:
      "Excellent facility. Extremely clean, and all equipment was fully functional. Ideal for our catering orders.",
  },
  {
    author: "Nirmala R.",
    rating: 4.8,
    date: "April 2026",
    comment:
      "Very convenient location near the teaching hospital. Clean counters and reliable gas supply. Will rent again.",
  },
];

// Icon and colour for each header badge; other labels get a star in teal
const BADGE_STYLES = {
  "Available Today": { icon: "● ", color: "var(--primary-green)" },
  "Verified Owner": { icon: "✓ ", color: "var(--primary-dark)" },
};
const OTHER_BADGE_STYLE = { icon: "★ ", color: "var(--accent-teal)" };

const assetId = parseInt(new URLSearchParams(window.location.search).get("id")) || 1;
const currentAsset = findListing(assetId) || listingsDatabase[0];
let currentRentMode = "daily";

populateAreaSelects();
initImageUpload(); // before initListAssetModal, see image-upload.js
initMobileMenu();
renderAssetDetails();
initBookingCard();
initModalDismiss();
initListAssetModal({ minDelay: 1500 });

function renderBadges() {
  const container = byId("asset-header-badges");
  container.innerHTML = "";
  (currentAsset.labels || []).forEach((lbl) => {
    const { icon, color } = BADGE_STYLES[lbl] || OTHER_BADGE_STYLE;
    const badge = document.createElement("span");
    badge.className = `detail-badge badge-${lbl.toLowerCase().replace(/\s+/g, "-")}`;
    badge.textContent = icon + lbl;
    Object.assign(badge.style, {
      backgroundColor: color,
      color: "white",
      padding: "0.3rem 0.75rem",
      borderRadius: "var(--radius-sm)",
      fontSize: "0.75rem",
      fontWeight: "700",
      textTransform: "uppercase",
    });
    container.appendChild(badge);
  });
}

function renderGallery() {
  const mainImg = byId("gallery-main-img");
  const thumbs = [byId("gallery-thumb-1"), byId("gallery-thumb-2")];
  const photos = currentAsset.images || [];

  mainImg.alt = currentAsset.title;
  if (photos.length > 0) {
    // Listings with fewer than 3 photos reuse them to fill the thumbnails
    mainImg.src = photos[0];
    thumbs[0].src = photos[1 % photos.length];
    thumbs[1].src = photos[2 % photos.length];
  } else {
    mainImg.src = currentAsset.image;
    thumbs[0].src = DEFAULT_THUMBNAILS[0];
    thumbs[1].src = DEFAULT_THUMBNAILS[1];
  }
}

function renderSpecs() {
  const container = byId("asset-specs-grid");
  container.innerHTML = "";
  Object.entries(currentAsset.specs).forEach(([key, val]) => {
    const spec = document.createElement("div");
    spec.className = "spec-card";
    spec.innerHTML = `
      <span class="spec-label">${escapeHtml(capitalize(key))}</span>
      <span class="spec-value">${escapeHtml(val)}</span>
    `;
    container.appendChild(spec);
  });
}

function renderHost() {
  const host = currentAsset.host || DEFAULT_HOST;
  byId("host-avatar-initial").textContent = host.avatar;
  byId("host-name").textContent = `Hosted by ${host.name}`;
  byId("host-joined").textContent = host.joined;
  byId("host-response-rate").textContent = `Response Rate: ${host.responseRate}`;
  byId("host-response-time").textContent = `Response Time: ${host.responseTime}`;
}

function starsHtml(rating) {
  const filled = Math.floor(rating);
  let html = "";
  for (let i = 0; i < 5; i++) {
    html += `<span style="color: ${i < filled ? "#F59E0B" : "#CBD5E1"};">★</span>`;
  }
  return html;
}

function renderReviews() {
  const container = byId("reviews-list-container");
  container.innerHTML = "";
  const reviews = currentAsset.reviewsList || DEFAULT_REVIEWS;

  if (reviews.length === 0) {
    container.innerHTML = `<p class="review-comment">No reviews yet. Be the first to rent this asset!</p>`;
  }

  reviews.forEach((rev) => {
    const review = document.createElement("div");
    review.className = "review-item";
    review.innerHTML = `
      <div class="review-header">
        <div class="review-author-meta">
          <div class="review-author-avatar">${escapeHtml(rev.author.charAt(0))}</div>
          <div>
            <h5 class="review-author-name">${escapeHtml(rev.author)}</h5>
            <span class="review-date">${escapeHtml(rev.date)}</span>
          </div>
        </div>
        <div class="review-rating-stars">${starsHtml(rev.rating)}</div>
      </div>
      <p class="review-comment">"${escapeHtml(rev.comment)}"</p>
    `;
    container.appendChild(review);
  });
}

function renderAssetDetails() {
  document.title = `${currentAsset.title} | Util Lanka`;

  byId("asset-title").textContent = currentAsset.title;
  byId("asset-category-badge").textContent = capitalize(currentAsset.category);
  byId("asset-rating-val").textContent = currentAsset.rating.toFixed(2);
  byId("asset-reviews-count").textContent = `(${currentAsset.reviews} reviews)`;
  byId("asset-address").textContent = currentAsset.location;

  renderBadges();
  renderGallery();
  byId("asset-description").textContent = currentAsset.description;
  renderSpecs();
  renderHost();

  byId("booking-card-rating").textContent = currentAsset.rating.toFixed(2);
  byId("booking-card-reviews").textContent = `(${currentAsset.reviews} reviews)`;
  renderReviews();
}

// Shows the price for the selected mode, with the other mode's price below it
function showBookingCardPrice() {
  const altPrice = byId("booking-card-alt-price");
  if (currentRentMode === "hourly") {
    byId("booking-card-price").textContent = formatLkr(hourlyRate(currentAsset));
    byId("booking-card-unit").textContent = `/ hour`;
    if (altPrice)
      altPrice.textContent = `or ${formatLkr(currentAsset.price)} / ${currentAsset.unit}`;
  } else {
    byId("booking-card-price").textContent = formatLkr(currentAsset.price);
    byId("booking-card-unit").textContent = `/ ${currentAsset.unit}`;
    if (altPrice && currentAsset.priceHourly) {
      altPrice.textContent = `or ${formatLkr(currentAsset.priceHourly)} / hour`;
    }
  }
}

function recalculateTotals() {
  let duration;
  let unit;
  if (currentRentMode === "daily") {
    duration = rentalDuration(
      byId("booking-start-date").value,
      byId("booking-end-date").value,
      currentAsset.unit,
    );
    unit = currentAsset.unit;
  } else {
    duration = parseInt(byId("booking-rent-hours").value) || 1;
    unit = "hour";
  }

  const cost = calculateBookingCost(currentAsset, currentRentMode, duration);
  byId("summary-duration-label").textContent = `${formatLkr(cost.rate)} × ${duration} ${unit}(s)`;
  byId("summary-base-total").textContent = formatLkr(cost.baseCost);
  byId("summary-platform-fee").textContent = formatLkr(cost.platformFee);
  byId("summary-deposit").textContent = formatLkr(cost.deposit);
  byId("summary-grand-total").textContent = formatLkr(cost.grandTotal);
}

function switchRentMode(mode) {
  currentRentMode = mode;
  const dailyBtn = byId("btn-rent-daily");
  const hourlyBtn = byId("btn-rent-hourly");
  if (mode === "daily") highlightRentModeButton(dailyBtn, hourlyBtn);
  else highlightRentModeButton(hourlyBtn, dailyBtn);

  const dailyInputs = byId("booking-daily-inputs");
  const hourlyInputs = byId("booking-hourly-inputs");
  if (dailyInputs) dailyInputs.style.display = mode === "daily" ? "grid" : "none";
  if (hourlyInputs) hourlyInputs.style.display = mode === "daily" ? "none" : "block";

  showBookingCardPrice();
  recalculateTotals();
}

function checkoutUrl(userName, userPhone) {
  let url = `checkout.html?id=${currentAsset.id}&name=${encodeURIComponent(userName)}&phone=${encodeURIComponent(userPhone)}`;
  if (currentRentMode === "daily") {
    url += `&rentMode=daily&start=${byId("booking-start-date").value}&end=${byId("booking-end-date").value}`;
  } else {
    url += `&rentMode=hourly&start=${byId("booking-rent-date").value}&time=${byId("booking-rent-time").value}&hours=${byId("booking-rent-hours").value}`;
  }
  return url;
}

function initBookingCard() {
  const today = todayISO();

  const altPrice = byId("booking-card-alt-price");
  if (altPrice) {
    if (currentAsset.priceHourly) {
      altPrice.style.display = "block";
    } else {
      altPrice.style.display = "none";
    }
  }
  showBookingCardPrice();

  const dailyBtn = byId("btn-rent-daily");
  const hourlyBtn = byId("btn-rent-hourly");
  if (dailyBtn && hourlyBtn) {
    dailyBtn.addEventListener("click", () => switchRentMode("daily"));
    hourlyBtn.addEventListener("click", () => switchRentMode("hourly"));
  }

  // Daily dates: today to tomorrow by default; the end can't be before the start
  const startDateInput = byId("booking-start-date");
  const endDateInput = byId("booking-end-date");
  if (startDateInput && endDateInput) {
    startDateInput.min = today;
    startDateInput.value = today;

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];
    endDateInput.min = tomorrowStr;
    endDateInput.value = tomorrowStr;

    startDateInput.addEventListener("change", () => {
      endDateInput.min = startDateInput.value;
      if (endDateInput.value < startDateInput.value) endDateInput.value = startDateInput.value;
      recalculateTotals();
    });
    endDateInput.addEventListener("change", recalculateTotals);
  }

  const rentDateInput = byId("booking-rent-date");
  if (rentDateInput) {
    rentDateInput.min = today;
    rentDateInput.value = today;
    rentDateInput.addEventListener("change", recalculateTotals);
  }
  byId("booking-rent-time")?.addEventListener("change", recalculateTotals);
  const rentHoursInput = byId("booking-rent-hours");
  if (rentHoursInput) {
    rentHoursInput.addEventListener("input", recalculateTotals);
    rentHoursInput.addEventListener("change", recalculateTotals);
  }

  recalculateTotals();

  // The booking card is a form only for its inputs: it never submits
  byId("booking-card-form")?.addEventListener("submit", (e) => e.preventDefault());

  // "Check availability": needs a name and phone number, then goes to checkout
  const bookingBtn = byId("booking-btn");
  bookingBtn?.addEventListener("click", (e) => {
    e.preventDefault();

    const userName = byId("booking-user-name").value.trim();
    const userPhone = byId("booking-user-contact").value.trim();
    if (!userName || !userPhone) {
      alert("Please provide your Name and Mobile Number to check availability.");
      byId("booking-user-name").focus();
      return;
    }

    const url = checkoutUrl(userName, userPhone);
    const restoreButton = showButtonSpinner(bookingBtn, "Redirecting...", {
      size: 18,
      inline: true,
    });
    setTimeout(() => {
      restoreButton();
      window.location.href = url;
    }, 1000);
  });
}
