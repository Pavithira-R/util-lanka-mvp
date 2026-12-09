import { describe, expect, it, vi } from "vitest";
import { addBookingRequest } from "../../../src/js/core/bookings.js";
import {
  DEFAULT_BOOKING_REQUESTS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_STATS,
} from "../../../src/js/data/dashboard-seed.js";

const van = { id: 2, title: "Mini Van" };
const request = {
  renter: "Test Renter",
  renterNic: "951234567V",
  renterPhone: "0771234567",
  asset: van,
  dates: "Jun 18, 2026 - Jun 20, 2026",
  duration: 2,
  price: 13000,
  rentMode: "daily",
};
const saved = (key) => JSON.parse(localStorage.getItem(key));

describe("addBookingRequest", () => {
  it("returns the new pending request", () => {
    expect(addBookingRequest(request)).toEqual({
      id: 104,
      renter: "Test Renter",
      renterNic: "951234567V",
      renterPhone: "0771234567",
      assetId: 2,
      assetTitle: "Mini Van",
      dates: "Jun 18, 2026 - Jun 20, 2026",
      duration: 2,
      price: 13000,
      status: "Pending",
      rentMode: "daily",
    });
  });

  it("adds the request before the seed requests on the first booking", () => {
    addBookingRequest(request);
    const requests = saved("bookingRequests");
    expect(requests).toHaveLength(DEFAULT_BOOKING_REQUESTS.length + 1);
    expect(requests[0].renter).toBe("Test Renter");
    expect(requests.slice(1)).toEqual(DEFAULT_BOOKING_REQUESTS);
  });

  it("counts the request as pending on the dashboard", () => {
    addBookingRequest(request);
    expect(saved("dashboardStats").pendingRequests).toBe(DEFAULT_STATS.pendingRequests + 1);
  });

  it("notifies the host", () => {
    addBookingRequest(request);
    const notifications = saved("dashboardNotifications");
    expect(notifications[0]).toEqual({
      time: "Just now",
      text: "New booking request from Test Renter for Mini Van",
    });
    expect(notifications).toHaveLength(DEFAULT_NOTIFICATIONS.length + 1);
  });

  it("gives every request a new id", () => {
    const first = addBookingRequest(request);
    const second = addBookingRequest({ ...request, renter: "Second Renter" });
    expect(second.id).toBe(first.id + 1);
    expect(
      saved("bookingRequests")
        .map((r) => r.renter)
        .slice(0, 2),
    ).toEqual(["Second Renter", "Test Renter"]);
  });

  it("starts at id 101 once the host has handled every request", () => {
    localStorage.setItem("bookingRequests", JSON.stringify([]));
    expect(addBookingRequest(request).id).toBe(101);
    expect(saved("bookingRequests")).toHaveLength(1);
  });

  it("stores an empty NIC and phone when they are not given", () => {
    const { renterNic, renterPhone } = addBookingRequest({
      ...request,
      renterNic: undefined,
      renterPhone: undefined,
    });
    expect(renterNic).toBe("");
    expect(renterPhone).toBe("");
  });

  it("does not change the seed data", () => {
    const before = JSON.stringify([DEFAULT_BOOKING_REQUESTS, DEFAULT_STATS, DEFAULT_NOTIFICATIONS]);
    addBookingRequest(request);
    expect(JSON.stringify([DEFAULT_BOOKING_REQUESTS, DEFAULT_STATS, DEFAULT_NOTIFICATIONS])).toBe(
      before,
    );
  });

  it("logs an error but still returns the request when storage is full", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(addBookingRequest(request).renter).toBe("Test Renter");
    expect(error).toHaveBeenCalledOnce();
  });
});
