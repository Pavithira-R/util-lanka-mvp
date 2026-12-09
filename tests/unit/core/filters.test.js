import { describe, expect, it } from "vitest";
import { filterListings, matchesKeyword, sortListings } from "../../../src/js/core/filters.js";

const kitchen = {
  id: 1,
  title: "Commercial Cloud Kitchen",
  description: "Certified kitchen near the hospital",
  category: "kitchens",
  location: "No. 12, Hospital Road, Jaffna",
  price: 3500,
  rating: 4.9,
  labels: ["Available Today", "Verified Owner"],
};
const van = {
  id: 2,
  title: "Mini Van",
  description: "Air conditioned van for deliveries",
  category: "vehicles",
  location: "Kilinochchi",
  price: 6500,
  rating: 4.8,
  labels: ["Verified Owner"],
};
const parking = {
  id: 3,
  title: "Gated Parking",
  description: "Covered space for one car",
  category: "parking",
  location: "Nallur",
  price: 800,
  rating: 4.7,
};
const listings = [kitchen, van, parking];

describe("matchesKeyword", () => {
  it("finds the keyword in the title or description, in any case", () => {
    expect(matchesKeyword(kitchen, "CLOUD")).toBe(true);
    expect(matchesKeyword(kitchen, "hospital")).toBe(true);
    expect(matchesKeyword(kitchen, "van")).toBe(false);
  });

  it("ignores surrounding spaces", () => {
    expect(matchesKeyword(van, "  van  ")).toBe(true);
  });

  it("matches everything for an empty keyword", () => {
    expect(matchesKeyword(parking, "")).toBe(true);
    expect(matchesKeyword(parking, "   ")).toBe(true);
  });
});

describe("filterListings", () => {
  it("returns every listing when no criteria are given", () => {
    expect(filterListings(listings)).toEqual(listings);
  });

  it("returns a new array", () => {
    expect(filterListings(listings)).not.toBe(listings);
  });

  it("filters by keyword", () => {
    expect(filterListings(listings, { keyword: "car" })).toEqual([parking]);
  });

  it("filters by area", () => {
    expect(filterListings(listings, { area: "district:Jaffna" })).toEqual([kitchen, parking]);
    expect(filterListings(listings, { area: "town:Kilinochchi" })).toEqual([van]);
  });

  it("filters by one category", () => {
    expect(filterListings(listings, { category: "vehicles" })).toEqual([van]);
  });

  it("filters by any of several categories", () => {
    expect(filterListings(listings, { categories: ["kitchens", "parking"] })).toEqual([
      kitchen,
      parking,
    ]);
  });

  it("lets a single category win over the category list", () => {
    expect(filterListings(listings, { category: "vehicles", categories: ["kitchens"] })).toEqual([
      van,
    ]);
  });

  it("filters by price range, including both ends", () => {
    expect(filterListings(listings, { minPrice: 800, maxPrice: 3500 })).toEqual([kitchen, parking]);
    expect(filterListings(listings, { minPrice: 4000 })).toEqual([van]);
  });

  it("keeps only listings that have every required label", () => {
    expect(filterListings(listings, { requiredLabels: ["Verified Owner"] })).toEqual([
      kitchen,
      van,
    ]);
    expect(
      filterListings(listings, { requiredLabels: ["Verified Owner", "Available Today"] }),
    ).toEqual([kitchen]);
  });

  it("combines criteria", () => {
    expect(
      filterListings(listings, { area: "district:Jaffna", maxPrice: 1000, keyword: "parking" }),
    ).toEqual([parking]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterListings(listings, { keyword: "boat" })).toEqual([]);
  });
});

describe("sortListings", () => {
  it("sorts by price, lowest first", () => {
    expect(sortListings(listings, "price-low")).toEqual([parking, kitchen, van]);
  });

  it("sorts by price, highest first", () => {
    expect(sortListings(listings, "price-high")).toEqual([van, kitchen, parking]);
  });

  it("sorts by rating, best first", () => {
    expect(sortListings([parking, van, kitchen], "rating")).toEqual([kitchen, van, parking]);
  });

  it("keeps the order for any other choice", () => {
    expect(sortListings(listings, "recommended")).toEqual(listings);
  });

  it("does not change the list it was given", () => {
    const original = [...listings];
    sortListings(listings, "price-high");
    expect(listings).toEqual(original);
  });
});
