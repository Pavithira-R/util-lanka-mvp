import { defineConfig } from "vitest/config";

// Dates are shown to users in Sri Lanka. Running every test in that time zone
// keeps date results the same on any machine. Set here, before the test
// workers start, because changing it inside a running worker is unreliable.
process.env.TZ = "Asia/Colombo";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.js"],
    setupFiles: ["tests/setup.js"],
    coverage: {
      include: ["src/js/**/*.js"],
      reporter: ["text", "html"],
      thresholds: {
        // The core logic has no page code in it, so every line of it is tested
        "src/js/core/**": { statements: 100, branches: 100, functions: 100, lines: 100 },
      },
    },
  },
});
