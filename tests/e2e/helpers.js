// Shared steps for the end-to-end tests.

import { expect } from "@playwright/test";

/** A tiny PNG, used as the photo when publishing a listing. */
export const photo = {
  name: "photo.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC",
    "base64",
  ),
};

/** The booking popup's price summary, from rate to total. */
export function bookingSummary(page) {
  return Promise.all(
    [
      "#summary-base-rate",
      "#summary-base-total",
      "#summary-platform-fee",
      "#summary-deposit",
      "#summary-grand-total",
    ].map((id) => page.locator(id).innerText()),
  );
}

/** The four stats at the top of the dashboard. */
export function dashboardStats(page) {
  return Promise.all(
    [
      "#stat-total-listings",
      "#stat-active-bookings",
      "#stat-monthly-earnings",
      "#stat-pending-requests",
    ].map((id) => page.locator(id).innerText()),
  );
}

/**
 * Accepts the next alert or confirm and returns its message. Without this,
 * Playwright dismisses dialogs, which cancels a confirm.
 */
export function acceptNextDialog(page) {
  return new Promise((resolve) => {
    page.once("dialog", async (dialog) => {
      const message = dialog.message();
      await dialog.accept();
      resolve(message);
    });
  });
}

/** Fills in and submits the List an Asset form on the current page. */
export async function publishListing(page, { title, category, location, price, unit = "day" }) {
  await page.locator(".list-asset-trigger").first().click();
  await expect(page.locator("#list-asset-modal")).toHaveClass(/active/);
  await page.fill("#listing-title-input", title);
  await page.selectOption("#listing-category-select", category);
  await page.selectOption("#listing-location-select", location);
  await page.fill("#listing-price-input", String(price));
  await page.selectOption("#listing-unit-select", unit);
  await page.fill("#listing-desc-input", `${title} for rent`);
  await page.setInputFiles("#listing-file-input", photo);
  await submitListingForm(page);
  await expect(page.locator("#listing-success-content")).toBeVisible();
}

/** Clicks Publish. Some pages put the button inside the form, others in the popup footer. */
export function submitListingForm(page) {
  return page.locator("#list-asset-modal button[type='submit']:visible").click();
}
