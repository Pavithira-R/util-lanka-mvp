/** Highlights the selected button of a daily / hourly toggle. */
export function highlightRentModeButton(selected, other) {
  selected.style.background = "var(--primary-dark)";
  selected.style.color = "white";
  other.style.background = "transparent";
  other.style.color = "var(--text-light)";
}
