import { describe, expect, it } from "vitest";
import {
  endFestivalPause,
  isFestivalPauseOn,
  startFestivalPause,
} from "../../../src/js/core/festival-pause.js";

const sampleListings = () => [
  { id: 1, status: "Active" },
  { id: 2, status: "Paused" },
  { id: 3, status: "Active" },
  { id: 4, status: "Active" },
];

describe("startFestivalPause", () => {
  it("pauses and marks only the active listings", () => {
    const listings = sampleListings();
    expect(startFestivalPause(listings)).toBe(3);
    expect(listings).toEqual([
      { id: 1, status: "Paused", pausedForFestival: true },
      { id: 2, status: "Paused" },
      { id: 3, status: "Paused", pausedForFestival: true },
      { id: 4, status: "Paused", pausedForFestival: true },
    ]);
  });

  it("pauses nothing when no listing is active", () => {
    const listings = [{ id: 1, status: "Paused" }];
    expect(startFestivalPause(listings)).toBe(0);
    expect(isFestivalPauseOn(listings)).toBe(false);
  });
});

describe("endFestivalPause", () => {
  it("turns back on only the listings the pause paused", () => {
    const listings = sampleListings();
    startFestivalPause(listings);
    expect(endFestivalPause(listings)).toBe(3);
    expect(listings).toEqual(sampleListings());
  });

  it("keeps listings the host paused themselves paused, wherever they are in the list", () => {
    const listings = [
      { id: 1, status: "Paused" },
      { id: 2, status: "Active" },
    ];
    startFestivalPause(listings);
    endFestivalPause(listings);
    expect(listings).toEqual([
      { id: 1, status: "Paused" },
      { id: 2, status: "Active" },
    ]);
  });

  it("works with a list shorter than three listings", () => {
    const listings = [{ id: 1, status: "Active" }];
    startFestivalPause(listings);
    expect(endFestivalPause(listings)).toBe(1);
    expect(listings).toEqual([{ id: 1, status: "Active" }]);
  });
});

describe("isFestivalPauseOn", () => {
  it("follows the pause from start to end", () => {
    const listings = sampleListings();
    expect(isFestivalPauseOn(listings)).toBe(false);
    startFestivalPause(listings);
    expect(isFestivalPauseOn(listings)).toBe(true);
    endFestivalPause(listings);
    expect(isFestivalPauseOn(listings)).toBe(false);
  });

  it("survives saving and loading", () => {
    const listings = sampleListings();
    startFestivalPause(listings);
    expect(isFestivalPauseOn(JSON.parse(JSON.stringify(listings)))).toBe(true);
  });
});
