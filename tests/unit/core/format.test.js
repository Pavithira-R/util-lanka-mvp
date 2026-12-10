import { describe, expect, it, vi } from "vitest";
import {
  capitalize,
  escapeHtml,
  formatLkr,
  formatLongDate,
  formatShortDate,
  todayISO,
} from "../../../src/js/core/format.js";

describe("escapeHtml", () => {
  it("escapes the characters that have a meaning in HTML", () => {
    expect(escapeHtml(`<b>Tom & "Jerry"</b>`)).toBe(
      "&lt;b&gt;Tom &amp; &quot;Jerry&quot;&lt;/b&gt;",
    );
    expect(escapeHtml("it's")).toBe("it&#39;s");
  });

  it("turns a script tag into plain text", () => {
    const div = document.createElement("div");
    div.innerHTML = `<p>${escapeHtml("<img src=x onerror=alert(1)>")}</p>`;
    expect(div.querySelector("img")).toBeNull();
    expect(div.textContent).toBe("<img src=x onerror=alert(1)>");
  });

  it("leaves ordinary text unchanged", () => {
    expect(escapeHtml("Secure Dry Storage Room (15x20 ft)")).toBe(
      "Secure Dry Storage Room (15x20 ft)",
    );
  });

  it("accepts numbers and treats missing values as empty", () => {
    expect(escapeHtml(4.9)).toBe("4.9");
    expect(escapeHtml(undefined)).toBe("");
    expect(escapeHtml(null)).toBe("");
  });
});

describe("capitalize", () => {
  it("upper-cases the first letter only", () => {
    expect(capitalize("kitchens")).toBe("Kitchens");
    expect(capitalize("power supply")).toBe("Power supply");
  });

  it("leaves an empty string empty", () => {
    expect(capitalize("")).toBe("");
  });
});

describe("formatLkr", () => {
  it("adds the currency and thousands separators", () => {
    expect(formatLkr(3500)).toBe("LKR 3,500");
    expect(formatLkr(1250000)).toBe("LKR 1,250,000");
  });

  it("formats zero", () => {
    expect(formatLkr(0)).toBe("LKR 0");
  });
});

describe("formatShortDate", () => {
  it("shows a short month name", () => {
    expect(formatShortDate("2026-06-18")).toBe("Jun 18, 2026");
    expect(formatShortDate("2027-01-05")).toBe("Jan 5, 2027");
  });

  it("returns an empty string for no date", () => {
    expect(formatShortDate("")).toBe("");
  });
});

describe("formatLongDate", () => {
  it("shows the full month name and a two-digit day", () => {
    expect(formatLongDate("2026-06-05")).toBe("June 05, 2026");
  });

  it("says the date is to be confirmed when there is none", () => {
    expect(formatLongDate("")).toBe("Date to be confirmed");
  });
});

describe("todayISO", () => {
  it("returns today's date as YYYY-MM-DD", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T10:00:00Z"));
    expect(todayISO()).toBe("2026-12-09");
  });
});
