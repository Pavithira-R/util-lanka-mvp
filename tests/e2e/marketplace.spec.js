import { expect, test } from "@playwright/test";
import { bookingSummary } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await page.goto("/marketplace.html");
});

const titles = (page) => page.locator("#marketplace-grid-container .listing-title");

test("shows every listing with its trust labels", async ({ page }) => {
  await expect(page.locator("#results-counter")).toHaveText("Showing 9 shared assets");
  await expect(titles(page)).toHaveCount(9);
  await expect(
    page.locator("#marketplace-grid-container .listing-card").first().locator(".card-label-badge"),
  ).not.toHaveCount(0);
});

test("searches by district and sorts by price", async ({ page }) => {
  await page.selectOption("#market-location", "district:Jaffna");
  await page.locator("#marketplace-search-form button[type='submit']").click();
  await expect(page.locator("#results-counter")).toHaveText(
    "Showing 6 shared assets in Jaffna District",
  );

  await page.selectOption("#market-sort", "price-low");
  await expect(titles(page)).toHaveText([
    "Gated Commercial Parking Space",
    "Motorbike Delivery Bike",
    "Three-Wheel Tuk-Tuk (Bajaj RE)",
    "Commercial Cloud Kitchen Space",
    "Professional Outdoor Sound & PA System",
    "Suzuki Every Mini Van (Dual A/C)",
  ]);
});

test("filters by trust label and price, then resets", async ({ page }) => {
  await page.check("#filter-verified-owner");
  await page.fill("#filter-price-max", "4000");
  await page.click(".btn-apply-filters");
  await expect(titles(page)).toHaveCount(7);
  expect((await titles(page).allTextContents()).sort()).toEqual(
    [
      "Gated Commercial Parking Space",
      "Motorbike Delivery Bike",
      "Three-Wheel Tuk-Tuk (Bajaj RE)",
      "Secure Dry Storage Room (15x20 ft)",
      "35 kVA Soundproof Diesel Generator",
      "Commercial Cloud Kitchen Space",
      "Commercial Deck Bakery Oven (Gas)",
    ].sort(),
  );

  await page.click("#btn-reset-filters");
  await expect(titles(page)).toHaveCount(9);
});

test("shows the listings as price pins on the map", async ({ page }) => {
  await page.click('.view-toggle-btn[data-view="map"]');
  await expect(page.locator("#marketplace-map")).toBeVisible();
  await expect(page.locator(".price-pin")).toHaveCount(9);

  // Listings in the same town share a spot and their pins overlap, so click the pin directly
  await page.locator('.price-pin[title="Gated Commercial Parking Space"]').dispatchEvent("click");
  await expect(page.locator(".leaflet-popup-content")).toContainText(
    "Gated Commercial Parking Space",
  );
  await expect(page.locator(".leaflet-popup-content")).toContainText("View details");

  await page.click('.view-toggle-btn[data-view="grid"]');
  await expect(titles(page)).toHaveCount(9);
});

test("books from a listing card", async ({ page }) => {
  await page.locator(".book-now-btn").first().click();
  await page.click("#modal-btn-rent-hourly");
  await page.fill("#booking-rent-hours", "4");
  const [rateLine] = await bookingSummary(page);
  expect(rateLine).toMatch(/^LKR [\d,]+ × 4 hour\(s\)$/);

  await page.fill("#booking-user-name", "Market Renter");
  await page.fill("#booking-user-contact", "0770000000");
  await page.locator("#modal-booking-form button[type='submit']").click();
  await expect(page.locator("#booking-success-content")).toBeVisible();
});
