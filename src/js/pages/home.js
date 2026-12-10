// Home page: hero search, category filters, featured listings, "How it works"
// tabs, testimonials, and the booking and List an Asset popups.

import { filterListings } from "../core/filters.js";
import { capitalize, escapeHtml, formatLkr } from "../core/format.js";
import { listingsDatabase } from "../core/listings.js";
import { populateAreaSelects } from "../ui/area-select.js";
import { initBookingModal, openBookingModal } from "../ui/booking-modal.js";
import { initImageUpload } from "../ui/image-upload.js";
import { initListAssetModal } from "../ui/list-asset-modal.js";
import { attachListingActions } from "../ui/listing-actions.js";
import { initMobileMenu } from "../ui/mobile-menu.js";
import { initModalDismiss } from "../ui/modals.js";

// Ids of listings the visitor has hearted
const wishlist = new Set();

populateAreaSelects();
initImageUpload(); // before initListAssetModal, see image-upload.js
initNavbar();
initMobileMenu();
initSearch();
initCategoryFilters();
renderListings(listingsDatabase);
initHowItWorks();
initTestimonialSlider();
initModalDismiss();
initBookingModal({ loadingLabel: "Verifying..." });
initListAssetModal({ minDelay: 1800, onPublished: () => renderListings(listingsDatabase) });

// Gives the header a background once the page is scrolled
function initNavbar() {
  const header = document.querySelector(".header");
  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 50);
  });
}

// Marks the category card and filter tab for `category` ("all" for none) as active
function highlightCategory(category) {
  document.querySelectorAll(".category-card").forEach((card) => card.classList.remove("active"));
  const card = document.querySelector(`.category-card[data-category="${category}"]`);
  if (card) card.classList.add("active");

  document.querySelectorAll(".filter-tab").forEach((tab) => tab.classList.remove("active"));
  const tab = document.querySelector(`.filter-tab[data-filter="${category}"]`);
  if (tab) tab.classList.add("active");
}

function listingsInCategory(category) {
  return category === "all" ? listingsDatabase : filterListings(listingsDatabase, { category });
}

function scrollToListings() {
  const section = document.getElementById("listings-section");
  if (section) section.scrollIntoView({ behavior: "smooth" });
}

function initSearch() {
  const searchForm = document.getElementById("hero-search-form");
  if (!searchForm) return;

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const category = document.getElementById("search-category").value;

    const results = filterListings(listingsDatabase, {
      keyword: document.getElementById("search-keyword").value,
      area: document.getElementById("search-location").value,
      category,
    });

    highlightCategory(category || "all");
    renderListings(results);
    scrollToListings();
  });
}

function initCategoryFilters() {
  // Category cards in the hero section
  document.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("click", () => {
      const category = card.getAttribute("data-category");
      highlightCategory(category);
      renderListings(listingsInCategory(category));
      scrollToListings();
    });
  });

  // Filter tabs above the listings
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const category = tab.getAttribute("data-filter");
      highlightCategory(category);
      renderListings(listingsInCategory(category));
    });
  });
}

function listingCardHtml(item) {
  // Cards show the first two specs only
  const specHtml = Object.entries(item.specs)
    .slice(0, 2)
    .map(
      ([key, val]) => `
          <div class="listing-spec-item">
            <span><strong>${escapeHtml(capitalize(key))}:</strong> ${escapeHtml(val)}</span>
          </div>
        `,
    )
    .join("");

  const isFav = wishlist.has(item.id) ? "active" : "";
  const heartFill = wishlist.has(item.id) ? "currentColor" : "none";

  return `
      <div class="listing-card" data-id="${item.id}">
        <div class="listing-image-container">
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
            <span class="listing-location">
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
              ${escapeHtml(item.rating)} <span style="font-size:0.75rem; color:var(--text-light); font-weight:400;">(${escapeHtml(item.reviews)})</span>
            </span>
          </div>

          <a href="details.html?id=${item.id}" style="color: inherit; text-decoration: none;">
            <h3 class="listing-title">${escapeHtml(item.title)}</h3>
          </a>

          <div class="listing-specs">
            ${specHtml}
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

function renderListings(listings) {
  const container = document.getElementById("listings-container");
  if (!container) return;

  if (listings.length === 0) {
    container.innerHTML = `
      <div class="no-listings-found">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
        <h3>No Listings Found</h3>
        <p>Try broadening your search keywords, or selecting a different location / category.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = listings.map(listingCardHtml).join("");
  attachListingActions(wishlist, openBookingModal);
}

// "How it works" tabs: one set of steps for renters, one for owners
function initHowItWorks() {
  const tabs = document.querySelectorAll(".toggle-tab");
  const contents = document.querySelectorAll(".stepper-content");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-tab");
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      contents.forEach((c) => c.classList.toggle("active", c.id === `${target}-steps`));
    });
  });
}

// Testimonials carousel with arrows, dots and a 6-second autoplay
function initTestimonialSlider() {
  const track = document.querySelector(".testimonials-track");
  const slides = Array.from(document.querySelectorAll(".testimonial-slide"));
  const prevBtn = document.getElementById("slider-prev");
  const nextBtn = document.getElementById("slider-next");
  const dotsContainer = document.querySelector(".slider-dots");

  if (!track || slides.length === 0) return;

  let currentIndex = 0;
  let autoPlayTimer;

  dotsContainer.innerHTML = slides
    .map(
      (_, i) => `
    <div class="slider-dot ${i === 0 ? "active" : ""}" data-index="${i}"></div>
  `,
    )
    .join("");
  const dots = Array.from(dotsContainer.querySelectorAll(".slider-dot"));

  function showSlide(index) {
    // Wrap around at both ends
    currentIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle("active", i === currentIndex));
  }

  function startAutoplay() {
    autoPlayTimer = setInterval(() => showSlide(currentIndex + 1), 6000);
  }

  function resetAutoplay() {
    clearInterval(autoPlayTimer);
    startAutoplay();
  }

  prevBtn.addEventListener("click", () => {
    resetAutoplay();
    showSlide(currentIndex - 1);
  });
  nextBtn.addEventListener("click", () => {
    resetAutoplay();
    showSlide(currentIndex + 1);
  });
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      resetAutoplay();
      showSlide(parseInt(dot.getAttribute("data-index")));
    });
  });

  startAutoplay();
}
