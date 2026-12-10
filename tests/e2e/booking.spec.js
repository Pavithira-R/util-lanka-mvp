import { expect, test } from "@playwright/test";
import { acceptNextDialog } from "./helpers.js";

// The full booking path: listing details, then checkout with NIC verification.

const detailsSummary = (page) =>
  Promise.all(
    [
      "#summary-duration-label",
      "#summary-base-total",
      "#summary-platform-fee",
      "#summary-deposit",
      "#summary-grand-total",
    ].map((id) => page.locator(id).innerText()),
  );

test("shows a listing's details and prices", async ({ page }) => {
  await page.goto("/details.html?id=2");
  await expect(page).toHaveTitle("Suzuki Every Mini Van (Dual A/C) | Util Lanka");
  await expect(page.locator("#asset-title")).toHaveText("Suzuki Every Mini Van (Dual A/C)");
  await expect(page.locator("#asset-specs-grid .spec-card")).toHaveCount(3);
  await expect(page.locator("#booking-card-price")).toHaveText("LKR 6,500");
  await expect(page.locator("#booking-card-alt-price")).toHaveText("or LKR 800 / hour");

  expect(await detailsSummary(page)).toEqual([
    "LKR 6,500 × 1 day(s)",
    "LKR 6,500",
    "LKR 325",
    "LKR 3,250",
    "LKR 10,075",
  ]);

  await page.click("#btn-rent-hourly");
  await page.fill("#booking-rent-hours", "6");
  await expect(page.locator("#booking-card-price")).toHaveText("LKR 800");
  expect(await detailsSummary(page)).toEqual([
    "LKR 800 × 6 hour(s)",
    "LKR 4,800",
    "LKR 240",
    "LKR 2,400",
    "LKR 7,440",
  ]);
});

test("books a listing through checkout and shows it on the dashboard", async ({ page }) => {
  await page.goto("/details.html?id=2");

  // Name and phone are required
  const missingDetails = acceptNextDialog(page);
  await page.click("#booking-btn");
  expect(await missingDetails).toContain("Please provide your Name and Mobile Number");

  await page.fill("#booking-user-name", "Detail Renter");
  await page.fill("#booking-user-contact", "0711111111");
  await page.click("#booking-btn");
  await expect(page).toHaveURL(/checkout\.html\?id=2&/);
  await expect(page.locator("#summary-title")).toHaveText("Suzuki Every Mini Van (Dual A/C)");
  await expect(page.locator("#grand-total-amount")).toHaveText("LKR 10,075");
  await expect(page.locator("#user-name")).toHaveValue("Detail Renter");

  // Choosing a payment method shows its instructions
  await page.locator(".payment-card").nth(1).click();
  await expect(page.locator("#info-bank")).toBeVisible();

  // An invalid NIC number is refused
  await page.fill("#user-nic", "12345");
  const badNic = acceptNextDialog(page);
  await page.click("#btn-confirm-booking");
  expect(await badNic).toContain("Verification Failed");
  await expect(page.locator("#success-confirmation-section")).toBeHidden();

  await page.fill("#user-nic", "951234567V");
  await page.click("#btn-confirm-booking");
  await expect(page.locator("#success-confirmation-section")).toBeVisible();
  await expect(page.locator("#success-owner-name")).toHaveText("Ravi Kumara");
  await expect(page.locator("#success-summary-nic")).toHaveText("951234567V");

  await page.goto("/dashboard.html");
  const request = page.locator(".request-item").first();
  await expect(request.locator(".request-renter-name")).toHaveText("Detail Renter");
  await expect(request).toContainText("NIC Verified: 951234567V");
  await expect(request.locator(".request-total-price")).toContainText("LKR 6,500");
});

test("prices an hourly checkout from the address", async ({ page }) => {
  await page.goto(
    "/checkout.html?id=6&rentMode=hourly&start=2027-02-01&time=10:00&hours=3&name=A&phone=1",
  );
  await expect(page.locator("#summary-dates-label")).toHaveText("Feb 1, 2027 at 10:00");
  await expect(page.locator("#price-item-label")).toHaveText("LKR 50 × 3 hour(s)");
  await expect(page.locator("#deposit-total")).toHaveText("LKR 75");
  await expect(page.locator("#grand-total-amount")).toHaveText("LKR 233");
});
