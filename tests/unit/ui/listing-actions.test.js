import { beforeEach, describe, expect, it, vi } from "vitest";
import { attachListingActions } from "../../../src/js/ui/listing-actions.js";

let heartBtn, heart, bookBtn;

beforeEach(() => {
  document.body.innerHTML = `
    <div class="listing-card">
      <button class="listing-wishlist-btn" data-id="7"><svg class="heart-icon" fill="none"></svg></button>
      <button class="book-now-btn" data-id="7">Book Now</button>
    </div>`;
  heartBtn = document.querySelector(".listing-wishlist-btn");
  heart = heartBtn.querySelector(".heart-icon");
  bookBtn = document.querySelector(".book-now-btn");
});

describe("attachListingActions", () => {
  it("adds a listing to the wishlist and fills the heart", () => {
    const wishlist = new Set();
    attachListingActions(wishlist, () => {});
    heartBtn.click();
    expect(wishlist.has(7)).toBe(true);
    expect(heartBtn.classList.contains("active")).toBe(true);
    expect(heart.getAttribute("fill")).toBe("currentColor");
  });

  it("removes a listing from the wishlist on a second click", () => {
    const wishlist = new Set([7]);
    attachListingActions(wishlist, () => {});
    heartBtn.click();
    expect(wishlist.has(7)).toBe(false);
    expect(heartBtn.classList.contains("active")).toBe(false);
    expect(heart.getAttribute("fill")).toBe("none");
  });

  it("does not pass the heart click on to the card", () => {
    const cardClick = vi.fn();
    document.querySelector(".listing-card").addEventListener("click", cardClick);
    attachListingActions(new Set(), () => {});
    heartBtn.click();
    expect(cardClick).not.toHaveBeenCalled();
  });

  it("books the listing from the Book Now button", () => {
    const onBook = vi.fn();
    attachListingActions(new Set(), onBook);
    bookBtn.click();
    expect(onBook).toHaveBeenCalledWith(7);
  });
});
