import { describe, expect, it } from "vitest";
import {
  DEPOSIT_RATE,
  PLATFORM_FEE_RATE,
  calculateBookingCost,
  hourlyRate,
  rentalDuration,
} from "../../../src/js/core/pricing.js";

const van = { price: 6500, priceHourly: 800, unit: "day" };

describe("rates", () => {
  it("charges a 5% platform fee and a 50% deposit", () => {
    expect(PLATFORM_FEE_RATE).toBe(0.05);
    expect(DEPOSIT_RATE).toBe(0.5);
  });
});

describe("hourlyRate", () => {
  it("uses the listing's own hourly price", () => {
    expect(hourlyRate(van)).toBe(800);
  });

  it("spreads the daily price over an 8-hour day when there is no hourly price", () => {
    expect(hourlyRate({ price: 3200 })).toBe(400);
    expect(hourlyRate({ price: 6500 })).toBe(813); // 812.5 rounded
  });
});

describe("rentalDuration", () => {
  it("counts the days between two dates", () => {
    expect(rentalDuration("2026-06-18", "2026-06-20", "day")).toBe(2);
  });

  it("counts a same-day booking as one day", () => {
    expect(rentalDuration("2026-06-18", "2026-06-18", "day")).toBe(1);
  });

  it("counts the days even when the dates are reversed", () => {
    expect(rentalDuration("2026-06-20", "2026-06-18", "day")).toBe(2);
  });

  it("counts calendar months for monthly listings", () => {
    expect(rentalDuration("2026-07-01", "2026-08-01", "month")).toBe(1);
    expect(rentalDuration("2026-01-15", "2026-04-15", "month")).toBe(3);
    expect(rentalDuration("2026-11-01", "2027-02-01", "month")).toBe(3);
  });

  it("counts at least one month", () => {
    expect(rentalDuration("2026-07-01", "2026-07-20", "month")).toBe(1);
  });

  it("counts 8 working hours per day for hourly listings", () => {
    expect(rentalDuration("2026-06-18", "2026-06-21", "hour")).toBe(24);
    expect(rentalDuration("2026-06-18", "2026-06-18", "hour")).toBe(8);
  });

  it("charges an hourly listing booked by date for 8 hours a day", () => {
    const listing = { price: 500, unit: "hour" };
    const duration = rentalDuration("2026-06-18", "2026-06-20", listing.unit);
    expect(calculateBookingCost(listing, "daily", duration).baseCost).toBe(8000);
  });

  it("falls back to 1 when a date is missing", () => {
    expect(rentalDuration("", "", "day")).toBe(1);
    expect(rentalDuration("", "", "month")).toBe(1);
  });
});

describe("calculateBookingCost", () => {
  it("prices a daily booking", () => {
    expect(calculateBookingCost(van, "daily", 3)).toEqual({
      rate: 6500,
      baseCost: 19500,
      platformFee: 975,
      deposit: 9750,
      grandTotal: 30225,
    });
  });

  it("prices an hourly booking", () => {
    expect(calculateBookingCost(van, "hourly", 5)).toEqual({
      rate: 800,
      baseCost: 4000,
      platformFee: 200,
      deposit: 2000,
      grandTotal: 6200,
    });
  });

  it("uses the daily price spread over 8 hours for hourly bookings without an hourly price", () => {
    expect(calculateBookingCost({ price: 3200 }, "hourly", 2).baseCost).toBe(800);
  });

  it("rounds the fee and deposit to whole rupees", () => {
    const cost = calculateBookingCost({ price: 2500, priceHourly: 50 }, "hourly", 3);
    expect(cost).toEqual({ rate: 50, baseCost: 150, platformFee: 8, deposit: 75, grandTotal: 233 });
  });

  it("takes half of the whole rental as the deposit for daily bookings", () => {
    expect(calculateBookingCost(van, "daily", 1).deposit).toBe(3250);
    expect(calculateBookingCost(van, "daily", 10).deposit).toBe(32500);
  });

  it("takes half of the whole rental as the deposit for monthly bookings", () => {
    expect(calculateBookingCost({ price: 2500, unit: "month" }, "daily", 3).deposit).toBe(3750);
  });

  it("takes half of the whole rental as the deposit for hourly bookings", () => {
    expect(calculateBookingCost(van, "hourly", 1).deposit).toBe(400);
    expect(calculateBookingCost(van, "hourly", 10).deposit).toBe(4000);
  });
});
