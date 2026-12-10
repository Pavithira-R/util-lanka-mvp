import { expect, test } from "@playwright/test";
import { acceptNextDialog, dashboardStats, publishListing, submitListingForm } from "./helpers.js";

const freezer = {
  title: "Chest Freezer",
  category: "equipment",
  location: "Nallur",
  price: 1600,
};

test("requires a photo before publishing", async ({ page }) => {
  await page.goto("/index.html");
  await page.locator(".list-asset-trigger").first().click();
  await page.fill("#listing-title-input", freezer.title);
  await page.selectOption("#listing-category-select", freezer.category);
  await page.selectOption("#listing-location-select", freezer.location);
  await page.fill("#listing-price-input", String(freezer.price));
  await page.fill("#listing-desc-input", "Chest freezer for events");

  const alert = acceptNextDialog(page);
  await submitListingForm(page);
  expect(await alert).toContain("At least one image is required");
  await expect(page.locator("#listing-success-content")).toBeHidden();
});

test("publishes a listing that shows up on every page", async ({ page }) => {
  await page.goto("/index.html");
  await publishListing(page, freezer);
  await expect(page.locator("#listings-container .listing-title").first()).toHaveText(
    freezer.title,
  );

  await page.goto("/marketplace.html");
  await expect(page.locator("#results-counter")).toHaveText("Showing 10 shared assets");
  await page
    .locator("#marketplace-grid-container .listing-card")
    .first()
    .locator("a")
    .first()
    .click();
  await expect(page).toHaveURL(/details\.html\?id=10$/);
  await expect(page.locator("#asset-title")).toHaveText(freezer.title);

  await page.goto("/dashboard.html");
  await expect(page.locator(".listing-card-title").first()).toHaveText(freezer.title);
  expect((await dashboardStats(page))[0]).toBe("5");
});

test("publishes from the dashboard and the checkout page", async ({ page }) => {
  await page.goto("/dashboard.html");
  await publishListing(page, { ...freezer, title: "Event Tent", location: "Mannar" });
  expect((await dashboardStats(page))[0]).toBe("5");

  await page.goto("/checkout.html?id=1");
  await publishListing(page, { ...freezer, title: "Folding Chairs", unit: "hour", price: 200 });

  await page.goto("/marketplace.html");
  await expect(page.locator("#marketplace-grid-container .listing-title").first()).toHaveText(
    "Folding Chairs",
  );
});

test("shows a title containing HTML as plain text", async ({ page }) => {
  const title = `<img src=x onerror="window.injected=true">Bad <b>title</b>`;
  await page.goto("/index.html");
  await publishListing(page, { ...freezer, title });

  for (const path of [
    "/index.html",
    "/marketplace.html",
    "/details.html?id=10",
    "/dashboard.html",
  ]) {
    await page.goto(path);
    await expect(page.getByText(title).first()).toBeVisible();
    expect(await page.evaluate(() => window.injected)).toBeUndefined();
  }
});
