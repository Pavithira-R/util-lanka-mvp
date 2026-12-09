import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.js"],
    coverage: {
      include: ["src/js/**/*.js"],
      reporter: ["text", "html"],
    },
  },
});
