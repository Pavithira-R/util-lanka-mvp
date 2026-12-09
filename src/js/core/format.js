/** "kitchens" -> "Kitchens" */
export function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** 3500 -> "LKR 3,500" */
export function formatLkr(amount) {
  return `LKR ${amount.toLocaleString()}`;
}

/** "2026-06-18" -> "Jun 18, 2026". Empty input gives "". */
export function formatShortDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** "2026-06-18" -> "June 18, 2026". Empty input gives "Date to be confirmed". */
export function formatLongDate(value) {
  if (!value) return "Date to be confirmed";
  return new Date(value + "T00:00").toLocaleDateString("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
  });
}

/** Today's date as "YYYY-MM-DD", for date inputs. */
export function todayISO() {
  return new Date().toISOString().split("T")[0];
}
