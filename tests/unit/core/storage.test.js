import { describe, expect, it, vi } from "vitest";
import {
  STORAGE_KEYS,
  hasKey,
  readJSON,
  removeKeys,
  writeJSON,
} from "../../../src/js/core/storage.js";

const failStorage = (method) =>
  vi.spyOn(Storage.prototype, method).mockImplementation(() => {
    throw new Error("Storage unavailable");
  });

describe("STORAGE_KEYS", () => {
  it("lists the six keys the demo saves", () => {
    expect(Object.values(STORAGE_KEYS)).toEqual([
      "userListings",
      "hostListings",
      "bookingRequests",
      "completedBookings",
      "dashboardStats",
      "dashboardNotifications",
    ]);
  });

  it("cannot be changed", () => {
    expect(Object.isFrozen(STORAGE_KEYS)).toBe(true);
  });
});

describe("readJSON", () => {
  it("reads a saved value", () => {
    localStorage.setItem("stats", JSON.stringify({ pending: 2 }));
    expect(readJSON("stats", {})).toEqual({ pending: 2 });
  });

  it("returns the fallback when nothing is saved", () => {
    expect(readJSON("missing", [1, 2])).toEqual([1, 2]);
  });

  it("returns a copy of the fallback, so changing it leaves the fallback alone", () => {
    const fallback = { items: [] };
    readJSON("missing", fallback).items.push("changed");
    expect(fallback.items).toEqual([]);
  });

  it("returns the fallback when the saved value is not valid JSON", () => {
    localStorage.setItem("broken", "{not json");
    expect(readJSON("broken", "fallback")).toBe("fallback");
  });

  it("returns the fallback when storage is unavailable", () => {
    failStorage("getItem");
    expect(readJSON("stats", { ok: true })).toEqual({ ok: true });
  });
});

describe("writeJSON", () => {
  it("saves a value as JSON and reports success", () => {
    expect(writeJSON("stats", { pending: 1 })).toBe(true);
    expect(localStorage.getItem("stats")).toBe('{"pending":1}');
  });

  it("reports failure when storage is full", () => {
    failStorage("setItem");
    expect(writeJSON("stats", { pending: 1 })).toBe(false);
  });
});

describe("hasKey", () => {
  it("tells whether a key has been saved", () => {
    expect(hasKey("stats")).toBe(false);
    localStorage.setItem("stats", "{}");
    expect(hasKey("stats")).toBe(true);
  });

  it("returns false when storage is unavailable", () => {
    failStorage("getItem");
    expect(hasKey("stats")).toBe(false);
  });
});

describe("removeKeys", () => {
  it("removes the given keys and nothing else", () => {
    localStorage.setItem("a", "1");
    localStorage.setItem("b", "2");
    localStorage.setItem("keep", "3");
    removeKeys(["a", "b"]);
    expect(localStorage.getItem("a")).toBeNull();
    expect(localStorage.getItem("b")).toBeNull();
    expect(localStorage.getItem("keep")).toBe("3");
  });

  it("ignores storage errors", () => {
    failStorage("removeItem");
    expect(() => removeKeys(["a"])).not.toThrow();
  });
});
