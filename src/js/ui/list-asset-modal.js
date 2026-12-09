// The "List an Asset" popup, available on every page.

import { publishListing } from "../core/listings.js";
import { getListingImages } from "./image-upload.js";
import { showModalForm, showModalSuccess } from "./modals.js";
import { showButtonSpinner } from "./spinner.js";

const byId = (id) => document.getElementById(id);

/** Opens the popup with an empty form. */
export function openListAssetModal() {
  const modal = byId("list-asset-modal");
  showModalForm(modal, byId("listing-form-content"), byId("listing-success-content"));
  modal.classList.add("active");
}

function readListingForm() {
  return {
    title: byId("listing-title-input").value,
    category: byId("listing-category-select").value,
    location: byId("listing-location-select").value,
    price: parseInt(byId("listing-price-input").value),
    unit: byId("listing-unit-select").value,
    description: byId("listing-desc-input").value,
  };
}

/**
 * Opens the popup from every ".list-asset-trigger" button and publishes the
 * listing when the form is sent. The spinner shows for at least `minDelay` ms.
 * `onPublished(listing)` lets the page show the new listing.
 */
export function initListAssetModal({ minDelay = 1800, onPublished = () => {} } = {}) {
  document.querySelectorAll(".list-asset-trigger").forEach((btn) => {
    btn.addEventListener("click", () => openListAssetModal());
  });

  const listingForm = byId("modal-listing-form");
  if (!listingForm) return;

  listingForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const fields = readListingForm();
    const restoreButton = showButtonSpinner(
      listingForm.querySelector("button[type='submit']"),
      "Publishing...",
    );

    // Read the photos while the spinner shows: form.reset() below clears them
    const imagesReady = getListingImages();
    const wait = new Promise((resolve) => setTimeout(resolve, minDelay));

    Promise.all([imagesReady, wait]).then(([images]) => {
      const listing = publishListing(fields, images);
      onPublished(listing);

      showModalSuccess(
        byId("list-asset-modal"),
        byId("listing-form-content"),
        byId("listing-success-content"),
      );
      restoreButton();
      listingForm.reset();
    });
  });
}
