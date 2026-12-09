/**
 * Wires up the buttons on rendered listing cards: the heart toggles the listing
 * in `wishlist` (a Set of ids) and "Book Now" calls `onBook(listingId)`.
 */
export function attachListingActions(wishlist, onBook) {
  document.querySelectorAll(".listing-wishlist-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const listingId = parseInt(btn.getAttribute("data-id"));
      const heart = btn.querySelector(".heart-icon");

      if (wishlist.has(listingId)) {
        wishlist.delete(listingId);
        btn.classList.remove("active");
        heart.setAttribute("fill", "none");
      } else {
        wishlist.add(listingId);
        btn.classList.add("active");
        heart.setAttribute("fill", "currentColor");
      }
    });
  });

  document.querySelectorAll(".book-now-btn").forEach((btn) => {
    btn.addEventListener("click", () => onBook(parseInt(btn.getAttribute("data-id"))));
  });
}
