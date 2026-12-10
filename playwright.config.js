import { defineConfig, devices } from "@playwright/test";

// End-to-end tests: they open the real pages in a browser and click through the
// main flows. Every test starts with empty storage, so it sees the seed data.

const PORT = 4173;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Dates are shown to users in Sri Lanka
    timezoneId: "Asia/Colombo",
    locale: "en-US",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /mobile\.spec\.js/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      testMatch: /mobile\.spec\.js/,
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: `npx serve . --listen ${PORT} --no-clipboard`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
  },
});
