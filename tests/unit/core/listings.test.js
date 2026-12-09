import { beforeEach, describe, expect, it, vi } from "vitest";
import { BASE_LISTINGS, CATEGORY_PLACEHOLDER_IMAGES } from "../../../src/js/data/listings.js";

// listings.js reads saved listings once, when it is first imported. Each test
// imports a fresh copy so it starts from what is in storage at that moment.
let listings;
async function loadModule() {
  vi.resetModules();
  listings = await import("../../../src/js/core/listings.js");
  return listings;
}

const form = {
  title: "Chest Freezer",
  category: "equipment",
  location: "Nallur",
  price: 1600,
  unit: "day",
  description: "Large freezer for events",
};
const savedListings = () => JSON.parse(localStorage.getItem("userListings"));

beforeEach(loadModule);

describe("listingsDatabase", () => {
  it("contains the seed listings when nothing has been published", () => {
    expect(listings.listingsDatabase).toEqual(BASE_LISTINGS);
  });

  it("puts listings published in this browser first", async () => {
    localStorage.setItem("userListings", JSON.stringify([{ id: 50, title: "Saved" }]));
    const { listingsDatabase } = await loadModule();
    expect(listingsDatabase[0]).toEqual({ id: 50, title: "Saved" });
    expect(listingsDatabase).toHaveLength(BASE_LISTINGS.length + 1);
  });
});

describe("findListing", () => {
  it("finds a listing by id", () => {
    expect(listings.findListing(2).title).toBe("Suzuki Every Mini Van (Dual A/C)");
  });

  it("returns undefined for an unknown id", () => {
    expect(listings.findListing(999)).toBeUndefined();
  });
});

describe("nextListingId", () => {
  it("is one more than the highest id", () => {
    expect(listings.nextListingId([{ id: 3 }, { id: 10 }, { id: 7 }])).toBe(11);
  });

  it("starts at 1 for an empty list", () => {
    expect(listings.nextListingId([])).toBe(1);
  });

  it("follows the seed listings by default", () => {
    expect(listings.nextListingId()).toBe(Math.max(...BASE_LISTINGS.map((l) => l.id)) + 1);
  });
});

describe("defaultHourlyRate", () => {
  it("uses the price itself for hourly listings", () => {
    expect(listings.defaultHourlyRate(900, "hour")).toBe(900);
  });

  it("spreads a daily price over 8 hours", () => {
    expect(listings.defaultHourlyRate(1600, "day")).toBe(200);
  });

  it("spreads a monthly price over 240 hours", () => {
    expect(listings.defaultHourlyRate(24000, "month")).toBe(100);
  });

  it("never goes below LKR 1", () => {
    expect(listings.defaultHourlyRate(3, "day")).toBe(1);
  });
});

describe("createListing", () => {
  const now = new Date("2026-12-09T08:30:00Z");

  it("builds a listing from the form", () => {
    const listing = listings.createListing(form, ["data:image/jpeg;base64,AAA"], { id: 42, now });
    expect(listing).toMatchObject({
      id: 42,
      ...form,
      priceHourly: 200,
      rating: 5,
      reviews: 0,
      image: "data:image/jpeg;base64,AAA",
      images: ["data:image/jpeg;base64,AAA"],
      labels: ["Available Today", "New Listing"],
      reviewsList: [],
      createdAt: "2026-12-09T08:30:00.000Z",
    });
  });

  it("uses the category's placeholder photo when there are no photos", () => {
    const listing = listings.createListing(form, [], { id: 1, now });
    expect(listing.image).toBe(CATEGORY_PLACEHOLDER_IMAGES.equipment);
  });

  it("falls back to the kitchen photo for an unknown category", () => {
    const listing = listings.createListing({ ...form, category: "boats" }, [], { id: 1, now });
    expect(listing.image).toBe(CATEGORY_PLACEHOLDER_IMAGES.kitchens);
  });

  it("gives the listing its own copy of the demo host", () => {
    const listing = listings.createListing(form, [], { id: 1, now });
    expect(listing.host).toEqual(BASE_LISTINGS[0].host);
    expect(listing.host).not.toBe(BASE_LISTINGS[0].host);
  });
});

describe("publishListing", () => {
  const photos = ["data:image/jpeg;base64,ONE", "data:image/jpeg;base64,TWO"];

  it("saves the listing and adds it to the start of the database", () => {
    const listing = listings.publishListing(form, photos);
    expect(listings.listingsDatabase[0]).toBe(listing);
    expect(savedListings()).toEqual([listing]);
  });

  it("gives each new listing the next free id", () => {
    const first = listings.publishListing(form);
    const second = listings.publishListing({ ...form, title: "Second" });
    expect(second.id).toBe(first.id + 1);
    expect(savedListings().map((l) => l.title)).toEqual(["Second", "Chest Freezer"]);
  });

  it("keeps listings published earlier", async () => {
    listings.publishListing(form);
    const reloaded = await loadModule();
    reloaded.publishListing({ ...form, title: "Later" });
    expect(savedListings()).toHaveLength(2);
  });

  it("saves only the first photo when all photos do not fit", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new Error("QuotaExceededError");
    });
    const listing = listings.publishListing(form, photos);
    expect(savedListings()[0].images).toEqual([photos[0]]);
    expect(listing.images).toEqual(photos); // still shown with every photo until reload
  });

  it("saves the placeholder photo when even one photo does not fit", () => {
    vi.spyOn(Storage.prototype, "setItem")
      .mockImplementationOnce(() => {
        throw new Error("QuotaExceededError");
      })
      .mockImplementationOnce(() => {
        throw new Error("QuotaExceededError");
      });
    listings.publishListing(form, photos);
    expect(savedListings()[0]).toMatchObject({
      images: [],
      image: CATEGORY_PLACEHOLDER_IMAGES.equipment,
    });
  });
});
