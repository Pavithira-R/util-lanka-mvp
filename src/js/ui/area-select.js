import { NORTHERN_DISTRICTS, NORTHERN_TOWNS } from "../data/towns.js";

/**
 * Fills a <select> with towns grouped by district. Search selects (`forSearch`)
 * keep their "All Locations" option and get an "All of <district>" option per
 * group; their values are "district:<name>" or "town:<name>".
 */
export function populateAreaSelect(select, forSearch) {
  if (!select) return;
  const anyOption = forSearch ? select.querySelector('option[value=""]') : null;
  select.innerHTML = "";
  if (anyOption) select.appendChild(anyOption);

  NORTHERN_DISTRICTS.forEach((district) => {
    const group = document.createElement("optgroup");
    group.label = `${district} District`;
    if (forSearch) {
      group.appendChild(new Option(`All of ${district} District`, `district:${district}`));
    }
    NORTHERN_TOWNS.filter((t) => t.district === district).forEach((t) => {
      group.appendChild(new Option(t.town, forSearch ? `town:${t.town}` : t.town));
    });
    select.appendChild(group);
  });
}

/** Fills every location select on the page: the two searches and the listing form. */
export function populateAreaSelects() {
  populateAreaSelect(document.getElementById("search-location"), true);
  populateAreaSelect(document.getElementById("market-location"), true);
  populateAreaSelect(document.getElementById("listing-location-select"), false);
}
