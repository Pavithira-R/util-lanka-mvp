import { describe, expect, it } from "vitest";
import { getListingCoords, getListingTown, matchesArea } from "../../../src/js/core/locations.js";

const inVavuniya = { id: 6, location: "No. 8, Mannar Road, Vavuniya" };
const inNallur = { id: 10, location: "Nallur" };
const inColombo = { id: 3, location: "No. 1, Galle Road, Colombo" };

describe("getListingTown", () => {
  it("reads the town from the last part of the address", () => {
    expect(getListingTown(inVavuniya)).toMatchObject({ town: "Vavuniya", district: "Vavuniya" });
  });

  it("works for an address that is only a town name", () => {
    expect(getListingTown(inNallur)).toMatchObject({ town: "Nallur", district: "Jaffna" });
  });

  it("returns null for towns outside the Northern Province", () => {
    expect(getListingTown(inColombo)).toBeNull();
  });
});

describe("getListingCoords", () => {
  it("places a listing close to its town centre", () => {
    const [lat, lng] = getListingCoords(inVavuniya);
    expect(Math.abs(lat - 8.7514)).toBeLessThan(0.01);
    expect(Math.abs(lng - 80.4971)).toBeLessThan(0.01);
  });

  it("gives listings in the same town different positions", () => {
    const a = getListingCoords({ id: 1, location: "Jaffna" });
    const b = getListingCoords({ id: 2, location: "Jaffna" });
    expect(a).not.toEqual(b);
  });

  it("always gives the same position for the same listing", () => {
    expect(getListingCoords(inNallur)).toEqual(getListingCoords(inNallur));
  });

  it("places listings in unknown towns near Jaffna", () => {
    const [lat, lng] = getListingCoords(inColombo);
    expect(Math.abs(lat - 9.6615)).toBeLessThan(0.01);
    expect(Math.abs(lng - 80.0255)).toBeLessThan(0.01);
  });
});

describe("matchesArea", () => {
  it("matches every listing when no area is chosen", () => {
    expect(matchesArea(inVavuniya, "")).toBe(true);
    expect(matchesArea(inColombo, "")).toBe(true);
  });

  it("matches listings in a chosen district", () => {
    expect(matchesArea(inNallur, "district:Jaffna")).toBe(true);
    expect(matchesArea(inVavuniya, "district:Jaffna")).toBe(false);
  });

  it("matches listings in a chosen town only", () => {
    expect(matchesArea(inNallur, "town:Nallur")).toBe(true);
    expect(matchesArea(inNallur, "town:Jaffna")).toBe(false);
  });

  it("does not match listings in unknown towns once an area is chosen", () => {
    expect(matchesArea(inColombo, "district:Jaffna")).toBe(false);
  });
});
