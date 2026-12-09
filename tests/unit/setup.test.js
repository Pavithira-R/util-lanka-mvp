import { describe, expect, it } from "vitest";

describe("test setup", () => {
  it("runs in the Sri Lanka time zone", () => {
    expect(new Date("2026-06-18T00:00:00Z").getTimezoneOffset()).toBe(-330);
  });

  it("starts every test with empty storage", () => {
    expect(localStorage.length).toBe(0);
    localStorage.setItem("leftover", "1");
  });

  it("clears storage written by the previous test", () => {
    expect(localStorage.getItem("leftover")).toBeNull();
  });
});
