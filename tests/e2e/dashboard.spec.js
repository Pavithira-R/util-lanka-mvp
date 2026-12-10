import { expect, test } from "@playwright/test";
import { acceptNextDialog, dashboardStats } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await page.goto("/dashboard.html");
});

const statuses = (page) => page.locator(".dashboard-listing-card .status-badge");

test("shows the seed data", async ({ page }) => {
  expect(await dashboardStats(page)).toEqual(["4", "2", "LKR 24,500", "3"]);
  await expect(page.locator(".dashboard-listing-card")).toHaveCount(4);
  await expect(page.locator(".request-item")).toHaveCount(3);
  // Each request shows the unit it was booked in
  await expect(page.locator(".request-dates-range")).toContainText([
    "(4 hour(s))",
    "(2 day(s))",
    "(1 month(s))",
  ]);
});

test("approves and declines booking requests", async ({ page }) => {
  const firstRequest = page.locator(".request-item").first();
  const renter = await firstRequest.locator(".request-renter-name").innerText();

  await firstRequest.getByRole("button", { name: "Approve" }).click();
  expect(await dashboardStats(page)).toEqual(["4", "3", "LKR 26,100", "2"]);
  await expect(page.locator("#earnings-tbody tr").first()).toContainText(renter);
  await expect(page.locator(".notification-text").first()).toContainText(
    `Approved booking request from ${renter}`,
  );

  await page.locator(".request-item").first().getByRole("button", { name: "Decline" }).click();
  expect(await dashboardStats(page)).toEqual(["4", "3", "LKR 26,100", "1"]);
  await expect(page.locator(".request-item")).toHaveCount(1);

  // Decisions are saved
  await page.reload();
  await expect(page.locator(".request-item")).toHaveCount(1);
});

test("pauses and reactivates a listing", async ({ page }) => {
  const firstCard = page.locator(".dashboard-listing-card").first();
  await firstCard.getByRole("button", { name: "Pause Listing" }).click();
  await expect(firstCard.locator(".status-badge")).toHaveText("Paused");
  await firstCard.getByRole("button", { name: "Mark Available" }).click();
  await expect(firstCard.locator(".status-badge")).toHaveText("Active");
});

test("festival pause keeps listings the host paused paused, and survives a reload", async ({
  page,
}) => {
  const button = page.locator("#btn-toggle-peak-season");
  // The host pauses the second listing themselves
  await page.locator(".dashboard-listing-card").nth(1).getByRole("button").first().click();
  const before = (await statuses(page).allTextContents()).map((text) => text.trim());
  expect(before).toEqual(["Active", "Paused", "Active", "Paused"]);

  await button.click();
  await expect(button).toHaveText("Peak Mode Active (Listings Paused)");
  await expect(statuses(page)).toHaveText(["Paused", "Paused", "Paused", "Paused"]);

  await page.reload();
  await expect(button).toHaveText("Peak Mode Active (Listings Paused)");
  await expect(statuses(page)).toHaveText(["Paused", "Paused", "Paused", "Paused"]);

  await button.click();
  await expect(button).toHaveText("Activate Nallur Festival Pause");
  await expect(statuses(page)).toHaveText(before);
});

test("resets the demo data", async ({ page }) => {
  await page.locator(".request-item").first().getByRole("button", { name: "Approve" }).click();
  expect((await dashboardStats(page))[3]).toBe("2");

  const confirmation = acceptNextDialog(page);
  await page.click("#btn-reset-demo");
  expect(await confirmation).toContain("Reset the demo?");
  await page.waitForLoadState("load");

  await expect(page.locator(".request-item")).toHaveCount(3);
  expect(await dashboardStats(page)).toEqual(["4", "2", "LKR 24,500", "3"]);
});
