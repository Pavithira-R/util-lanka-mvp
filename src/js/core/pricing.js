// Booking cost rules shared by the booking popup, the details page and checkout.

export const PLATFORM_FEE_RATE = 0.05;
export const DEPOSIT_RATE = 0.5;

// Used when a listing has no hourly price of its own
const WORK_HOURS_PER_DAY = 8;

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/** The listing's hourly price, or its daily price spread over an 8-hour day. */
export function hourlyRate(listing) {
  return listing.priceHourly || Math.round(listing.price / WORK_HOURS_PER_DAY);
}

/**
 * Number of billing units between two dates ("YYYY-MM-DD"). Monthly listings
 * count calendar months, hourly listings count 8 working hours per day, and
 * daily listings count days. Always at least 1.
 */
export function rentalDuration(startValue, endValue, unit) {
  const start = new Date(startValue);
  const end = new Date(endValue);

  if (unit === "month") {
    const months =
      (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    return Math.max(1, months || 1);
  }
  const days = Math.ceil(Math.abs(end - start) / MS_PER_DAY) || 1;
  return unit === "hour" ? days * WORK_HOURS_PER_DAY : days;
}

/**
 * Cost breakdown for renting `listing` for `duration` units.
 * `mode` is "daily" (billed in the listing's own unit: hour, day or month) or "hourly".
 *
 * The refundable deposit is half of one unit's price for daily bookings and
 * half of the whole rental for hourly bookings.
 */
export function calculateBookingCost(listing, mode, duration) {
  const rate = mode === "hourly" ? hourlyRate(listing) : listing.price;
  const baseCost = rate * duration;
  const deposit =
    mode === "hourly"
      ? Math.round(rate * duration * DEPOSIT_RATE)
      : Math.round(listing.price * DEPOSIT_RATE);
  const platformFee = Math.round(baseCost * PLATFORM_FEE_RATE);

  return {
    rate,
    baseCost,
    platformFee,
    deposit,
    grandTotal: baseCost + platformFee + deposit,
  };
}
