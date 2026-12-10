import { expect, test } from "@playwright/test";
import { bookingSummary, dashboardStats } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await page.goto("/index.html");
});

test("shows the seed listings", async ({ page }) => {
  await expect(page.locator("#listings-container .listing-card")).toHaveCount(9);
});

test("filters the listings by category", async ({ page }) => {
  await page.click('.filter-tab[data-filter="vehicles"]');
  await expect(page.locator("#listings-container .listing-title")).toHaveText([
    "Suzuki Every Mini Van (Dual A/C)",
    "Three-Wheel Tuk-Tuk (Bajaj RE)",
    "Motorbike Delivery Bike",
  ]);

  await page.click('.filter-tab[data-filter="all"]');
  await expect(page.locator("#listings-container .listing-card")).toHaveCount(9);
});

test("searches by keyword and district", async ({ page }) => {
  await page.fill("#search-keyword", "kitchen");
  await page.selectOption("#search-location", "district:Jaffna");
  await page.locator("#hero-search-form button[type='submit']").click();

  await expect(page.locator("#listings-container .listing-title")).toHaveText([
    "Commercial Cloud Kitchen Space",
  ]);
});

test("marks a listing as a favourite", async ({ page }) => {
  const heart = page.locator(".listing-wishlist-btn").first();
  await heart.click();
  await expect(heart).toHaveClass(/active/);
  await heart.click();
  await expect(heart).not.toHaveClass(/active/);
});

test("prices a booking by day and by hour in the booking popup", async ({ page }) => {
  // The second card is the mini van: LKR 6,500 a day or LKR 800 an hour
  await page.locator(".book-now-btn").nth(1).click();
  await expect(page.locator("#booking-asset-title")).toHaveText("Suzuki Every Mini Van (Dual A/C)");
  await expect(page.locator("#booking-asset-rate")).toHaveText("LKR 6,500 / day");

  await page.fill("#booking-duration", "3");
  expect(await bookingSummary(page)).toEqual([
    "LKR 6,500 × 3 day(s)",
    "LKR 19,500",
    "LKR 975",
    "LKR 9,750",
    "LKR 30,225",
  ]);

  await page.click("#modal-btn-rent-hourly");
  await page.fill("#booking-rent-hours", "5");
  await expect(page.locator("#booking-asset-rate")).toHaveText("LKR 800 / hour");
  expect(await bookingSummary(page)).toEqual([
    "LKR 800 × 5 hour(s)",
    "LKR 4,000",
    "LKR 200",
    "LKR 2,000",
    "LKR 6,200",
  ]);
});

test("sends a quick booking request to the host dashboard", async ({ page }) => {
  await page.locator(".book-now-btn").nth(1).click();
  await page.fill("#booking-start-date", "2027-01-05");
  await page.fill("#booking-duration", "2");
  await page.fill("#booking-user-name", "Quick Renter");
  await page.fill("#booking-user-contact", "0771234567");
  await page.locator("#modal-booking-form button[type='submit']").click();

  await expect(page.locator("#booking-success-content")).toBeVisible();
  await expect(page.locator("#booking-ref-code")).toContainText("Reference ID:");

  await page.goto("/dashboard.html");
  const request = page.locator(".request-item").first();
  await expect(request.locator(".request-renter-name")).toHaveText("Quick Renter");
  await expect(request.locator(".request-asset-title")).toHaveText(
    "Suzuki Every Mini Van (Dual A/C)",
  );
  await expect(request.locator(".request-dates-range")).toContainText("(2 day(s))");
  expect((await dashboardStats(page))[3]).toBe("4");
});

test("does not show the mobile menu on a desktop screen", async ({ page }) => {
  await expect(page.locator("#menu-toggle-btn")).toBeHidden();
  await expect(page.locator("#mobile-menu")).toBeHidden();
});

test("links My Dashboard to the host dashboard", async ({ page }) => {
  await page.click("#nav-dashboard-link");
  await expect(page).toHaveURL(/dashboard\.html$/);
});
