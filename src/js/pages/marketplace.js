// Browse Assets page: search, sidebar filters, sorting, grid and map views, and
// the booking and List an Asset popups.

import { filterListings, sortListings } from "../core/filters.js";
import { capitalize, escapeHtml, formatLkr } from "../core/format.js";
import { listingsDatabase } from "../core/listings.js";
import { getListingCoords, getListingTown } from "../core/locations.js";
import { populateAreaSelects } from "../ui/area-select.js";
import { initBookingModal, openBookingModal } from "../ui/booking-modal.js";
import { initImageUpload } from "../ui/image-upload.js";
import { initListAssetModal } from "../ui/list-asset-modal.js";
import { attachListingActions } from "../ui/listing-actions.js";
import { initMobileMenu } from "../ui/mobile-menu.js";
import { initModalDismiss } from "../ui/modals.js";

const byId = (id) => document.getElementById(id);

// Badge colour class for each trust label; other labels use "label-trusted"
const LABEL_CLASSES = {
  "Available Today": "label-today",
  "Verified Owner": "label-owner",
  "Most Booked": "label-booked",
};

// Whole Northern Province, shown on the map when there are no results
const PROVINCE_CENTER = [9.2, 80.4];
const PROVINCE_ZOOM = 8;

const wishlist = new Set(); // ids of listings the visitor has hearted
let shownListings = []; // listings in the current results, shown in grid or map view
let marketplaceMap = null; // Leaflet map, created the first time Map view is opened
let mapMarkers = null;

populateAreaSelects();
initImageUpload(); // before initListAssetModal, see image-upload.js
initMobileMenu();
renderMarketplace(listingsDatabase);
initFilters();
initModalDismiss();
initBookingModal({ loadingLabel: "Confirming..." });
initListAssetModal({ minDelay: 1800, onPublished: () => renderMarketplace(listingsDatabase) });
initViewToggle();

function listingCardHtml(item) {
  let badgesHtml = "";
  if (item.labels && item.labels.length > 0) {
    badgesHtml =
      `<div class="card-badges-container">` +
      item.labels
        .map(
          (lbl) =>
            `<span class="card-label-badge ${LABEL_CLASSES[lbl] || "label-trusted"}">${escapeHtml(lbl)}</span>`,
        )
        .join("") +
      `</div>`;
  }

  const isFav = wishlist.has(item.id) ? "active" : "";
  const heartFill = wishlist.has(item.id) ? "currentColor" : "none";
  const [spec1, spec2] = Object.entries(item.specs);

  return `
      <div class="listing-card" data-id="${item.id}">
        <div class="listing-image-container">
          ${badgesHtml}
          <a href="details.html?id=${item.id}">
            <img class="listing-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          </a>
          <button class="listing-wishlist-btn ${isFav}" aria-label="Add to wishlist" data-id="${item.id}">
            <svg class="heart-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="${heartFill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
            </svg>
          </button>
          <span class="badge badge-teal listing-category-badge">${escapeHtml(capitalize(item.category))}</span>
        </div>

        <div class="listing-content">
          <div class="listing-meta">
            <span class="listing-location" title="${escapeHtml(item.location)}">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              ${escapeHtml(item.location)}
            </span>
            <span class="listing-rating">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
              ${escapeHtml(item.rating)} <span style="font-size:0.725rem; color:var(--text-light); font-weight:400;">(${escapeHtml(item.reviews)})</span>
            </span>
          </div>

          <a href="details.html?id=${item.id}" style="color: inherit; text-decoration: none;">
            <h3 class="listing-title">${escapeHtml(item.title)}</h3>
          </a>

          <div class="listing-specs">
            <div class="listing-spec-item">
              <span><strong>${escapeHtml(capitalize(spec1[0]))}:</strong> ${escapeHtml(spec1[1])}</span>
            </div>
            <div class="listing-spec-item">
              <span><strong>${escapeHtml(capitalize(spec2[0]))}:</strong> ${escapeHtml(spec2[1])}</span>
            </div>
          </div>

          <div class="listing-price-container">
            <div class="listing-price">
              ${formatLkr(item.price)}<span> / ${escapeHtml(item.unit)}</span>
            </div>
            <button class="btn btn-secondary btn-sm book-now-btn" data-id="${item.id}" style="padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: var(--radius-md);">
              Book Now
            </button>
          </div>
        </div>
      </div>
    `;
}

function renderMarketplace(listings) {
  const container = byId("marketplace-grid-container");
  if (!container) return;

  shownListings = listings;
  if (marketplaceMap && !byId("marketplace-map").hidden) renderMapMarkers();

  byId("results-counter").textContent =
    listings.length === 1 ? "Showing 1 shared asset" : `Showing ${listings.length} shared assets`;

  if (listings.length === 0) {
    container.innerHTML = `
      <div class="no-listings-found" style="grid-column: 1 / -1;">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
        <h3>No Assets Found</h3>
        <p>No listings matched your criteria. Try resetting the filters or modifying your search.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = listings.map(listingCardHtml).join("");
  attachListingActions(wishlist, openBookingModal);
}

// Reads the top search bar and the sidebar filters
function readFilters() {
  const trustFilters = [
    ["filter-avail-today", "Available Today"],
    ["filter-verified-owner", "Verified Owner"],
    ["filter-community-trusted", "Community Trusted"],
  ];

  return {
    keyword: byId("market-keyword").value,
    area: byId("market-location").value,
    // The top category select wins over the sidebar checkboxes
    category: byId("market-category").value,
    categories: Array.from(document.querySelectorAll('input[name="category"]:checked')).map(
      (el) => el.value,
    ),
    minPrice: parseInt(byId("filter-price-min").value) || 0,
    maxPrice: parseInt(byId("filter-price-max").value) || Infinity,
    requiredLabels: trustFilters.filter(([id]) => byId(id).checked).map(([, label]) => label),
  };
}

function applyAllFilters() {
  const filters = readFilters();
  const results = sortListings(
    filterListings(listingsDatabase, filters),
    byId("market-sort").value,
  );
  renderMarketplace(results);

  // Say which area the results are for, e.g. "Showing 5 shared assets in Jaffna District"
  if (filters.area) {
    const select = byId("market-location");
    const areaName = select.options[select.selectedIndex].text.replace("All of ", "");
    byId("results-counter").textContent += ` in ${areaName}`;
  }
}

function initFilters() {
  const searchForm = byId("marketplace-search-form");
  const sidebarForm = byId("sidebar-filters-form");

  [searchForm, sidebarForm].forEach((form) => {
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      applyAllFilters();
    });
  });

  byId("btn-reset-filters")?.addEventListener("click", () => {
    searchForm.reset();
    sidebarForm.reset();
    renderMarketplace(listingsDatabase);
  });

  byId("market-sort")?.addEventListener("change", applyAllFilters);
}

function initViewToggle() {
  const buttons = document.querySelectorAll(".view-toggle-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const showMap = btn.dataset.view === "map";
      buttons.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      byId("marketplace-grid-container").hidden = showMap;
      byId("marketplace-map").hidden = !showMap;
      if (showMap) showMapView();
    });
  });
}

function showMapView() {
  const mapEl = byId("marketplace-map");

  // Leaflet comes from a CDN, so it is missing when offline
  if (typeof L === "undefined") {
    mapEl.classList.add("map-unavailable");
    mapEl.textContent =
      "The map needs an internet connection. Switch back to Grid view to see the listings.";
    return;
  }

  if (!marketplaceMap) {
    marketplaceMap = L.map(mapEl, { scrollWheelZoom: false });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(marketplaceMap);
    mapMarkers = L.layerGroup().addTo(marketplaceMap);
  }

  // The map was hidden while created or resized, so let Leaflet re-measure it
  marketplaceMap.invalidateSize();
  renderMapMarkers();
}

function renderMapMarkers() {
  mapMarkers.clearLayers();

  const points = shownListings.map((item) => {
    const coords = getListingCoords(item);
    const town = getListingTown(item);
    const marker = L.marker(coords, {
      title: item.title,
      icon: L.divIcon({
        className: "price-pin",
        html: `<span>${formatLkr(item.price)}</span>`,
        iconSize: null,
      }),
    });
    marker.bindPopup(`
      <div class="map-popup">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">
        <h4>${escapeHtml(item.title)}</h4>
        <p>${escapeHtml(town ? `${town.town}, ${town.district} District` : item.location)}</p>
        <p><strong>${formatLkr(item.price)}</strong> / ${escapeHtml(item.unit)}</p>
        <a href="details.html?id=${item.id}" class="btn btn-sm btn-primary" style="color: white;">View details</a>
      </div>
    `);
    marker.addTo(mapMarkers);
    return coords;
  });

  if (points.length > 0) {
    marketplaceMap.fitBounds(points, { padding: [50, 50], maxZoom: 13 });
  } else {
    marketplaceMap.setView(PROVINCE_CENTER, PROVINCE_ZOOM);
  }
}
