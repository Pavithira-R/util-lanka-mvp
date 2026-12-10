import { expect, test } from "@playwright/test";

// Runs on a phone-sized screen (see the "mobile" project in playwright.config.js)

const pages = [
  "/index.html",
  "/marketplace.html",
  "/details.html?id=2",
  "/checkout.html?id=2",
  "/checkout.html?id=6&rentMode=hourly",
  "/dashboard.html",
];

// A page wider than the screen makes the phone zoom out, and everything looks tiny
for (const width of [360, 412]) {
  test(`every page fits a ${width}px wide screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    for (const path of pages) {
      await page.goto(path);
      expect(await page.evaluate(() => window.innerWidth), path).toBe(width);
    }
  });
}

for (const path of ["/index.html", "/marketplace.html", "/details.html?id=1", "/dashboard.html"]) {
  test(`opens and closes the mobile menu on ${path}`, async ({ page }) => {
    await page.goto(path);
    const toggle = page.locator("#menu-toggle-btn");
    const menu = page.locator("#mobile-menu");

    await toggle.click();
    await expect(menu).toHaveClass(/active/);

    // Tapping outside closes it: left of the drawer, below the header
    await page.mouse.click(20, 500);
    await expect(menu).not.toHaveClass(/active/);
  });
}

test("closes the menu after a link to a section of the same page", async ({ page }) => {
  await page.goto("/index.html");
  await page.click("#menu-toggle-btn");
  await page.locator("#mobile-menu a", { hasText: "How it Works" }).click();
  await expect(page.locator("#mobile-menu")).not.toHaveClass(/active/);
  await expect(page).toHaveURL(/#how-it-works-section$/);
});

test("opens another page from the menu", async ({ page }) => {
  await page.goto("/index.html");
  await page.click("#menu-toggle-btn");
  await page.locator("#mobile-menu a", { hasText: "Browse Assets" }).click();
  await expect(page).toHaveURL(/marketplace\.html$/);
});

test("opens the List an Asset form from the menu", async ({ page }) => {
  await page.goto("/marketplace.html");
  await page.click("#menu-toggle-btn");
  await page.locator("#mobile-menu .list-asset-trigger").click();
  await expect(page.locator("#list-asset-modal")).toHaveClass(/active/);
});
