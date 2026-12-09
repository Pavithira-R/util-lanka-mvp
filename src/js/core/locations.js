import { NORTHERN_TOWNS } from "../data/towns.js";

/**
 * The listing's town: the last part of its address
 * ("No. 8, Mannar Road, Vavuniya" -> Vavuniya). Null for unknown towns.
 */
export function getListingTown(listing) {
  const parts = listing.location.split(",");
  const townName = parts[parts.length - 1].trim();
  return NORTHERN_TOWNS.find((t) => t.town === townName) || null;
}

/**
 * Map position for a listing: its town centre, moved a little by id so that
 * listings in the same town do not cover each other. Unknown towns use Jaffna.
 */
export function getListingCoords(listing) {
  const town = getListingTown(listing) || NORTHERN_TOWNS[0];
  const angle = listing.id * 2.4; // close to the golden angle, spreads neighbouring ids out
  const radius = 0.004 + 0.002 * (listing.id % 3);
  return [town.lat + radius * Math.cos(angle), town.lng + radius * Math.sin(angle)];
}

/**
 * Whether a listing is in `area`: "" (anywhere), "district:<name>" or
 * "town:<name>", as used by the location search selects.
 */
export function matchesArea(listing, area) {
  if (!area) return true;
  const town = getListingTown(listing);
  if (!town) return false;
  const [kind, name] = area.split(":");
  return kind === "district" ? town.district === name : town.town === name;
}
