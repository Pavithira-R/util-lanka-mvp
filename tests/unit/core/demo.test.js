import { describe, expect, it } from "vitest";
import { DEMO_STORAGE_KEYS, resetDemoData } from "../../../src/js/core/demo.js";
import { STORAGE_KEYS } from "../../../src/js/core/storage.js";

describe("resetDemoData", () => {
  it("covers every key the demo saves", () => {
    expect(DEMO_STORAGE_KEYS).toEqual(Object.values(STORAGE_KEYS));
  });

  it("removes all saved demo state", () => {
    DEMO_STORAGE_KEYS.forEach((key) => localStorage.setItem(key, "[]"));
    resetDemoData();
    DEMO_STORAGE_KEYS.forEach((key) => expect(localStorage.getItem(key)).toBeNull());
  });

  it("leaves other saved data alone", () => {
    localStorage.setItem("theme", "dark");
    resetDemoData();
    expect(localStorage.getItem("theme")).toBe("dark");
  });
});
