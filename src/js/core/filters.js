import { matchesArea } from "./locations.js";

/** Whether the keyword appears in the listing's title or description (any case). */
export function matchesKeyword(listing, keyword) {
  const term = keyword.toLowerCase().trim();
  return (
    !term ||
    listing.title.toLowerCase().includes(term) ||
    listing.description.toLowerCase().includes(term)
  );
}

/**
 * Filters listings by search criteria. Every criterion is optional:
 * - keyword: text to find in the title or description
 * - area: "", "district:<name>" or "town:<name>"
 * - category: one category; when set, `categories` is ignored
 * - categories: any of these categories
 * - minPrice / maxPrice: price range, inclusive
 * - requiredLabels: labels the listing must all have, e.g. "Verified Owner"
 */
export function filterListings(
  listings,
  {
    keyword = "",
    area = "",
    category = "",
    categories = [],
    minPrice = 0,
    maxPrice = Infinity,
    requiredLabels = [],
  } = {},
) {
  return listings.filter((item) => {
    let matchesCategory = true;
    if (category) {
      matchesCategory = item.category === category;
    } else if (categories.length > 0) {
      matchesCategory = categories.includes(item.category);
    }

    return (
      matchesKeyword(item, keyword) &&
      matchesArea(item, area) &&
      matchesCategory &&
      item.price >= minPrice &&
      item.price <= maxPrice &&
      requiredLabels.every((label) => item.labels && item.labels.includes(label))
    );
  });
}

/** Returns a sorted copy: "price-low", "price-high", "rating", or unchanged. */
export function sortListings(listings, criterion) {
  const copy = [...listings];
  if (criterion === "price-low") return copy.sort((a, b) => a.price - b.price);
  if (criterion === "price-high") return copy.sort((a, b) => b.price - a.price);
  if (criterion === "rating") return copy.sort((a, b) => b.rating - a.rating);
  return copy;
}
