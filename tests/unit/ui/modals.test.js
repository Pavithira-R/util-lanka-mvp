import { beforeEach, describe, expect, it } from "vitest";
import {
  closeAllModals,
  initModalDismiss,
  setModalFooterDisplay,
  showModalForm,
  showModalSuccess,
} from "../../../src/js/ui/modals.js";

let overlay, content, closeBtn, footer, form, success;

beforeEach(() => {
  document.body.innerHTML = `
    <div class="modal-overlay active" id="modal">
      <div class="modal-content">
        <button class="modal-close">x</button>
        <div id="form"></div>
        <div id="success"></div>
        <div class="modal-footer"></div>
      </div>
    </div>
    <div class="modal-overlay active" id="other"></div>`;
  overlay = document.getElementById("modal");
  content = overlay.querySelector(".modal-content");
  closeBtn = overlay.querySelector(".modal-close");
  footer = overlay.querySelector(".modal-footer");
  form = document.getElementById("form");
  success = document.getElementById("success");
});

const openCount = () => document.querySelectorAll(".modal-overlay.active").length;

describe("closeAllModals", () => {
  it("closes every open popup", () => {
    closeAllModals();
    expect(openCount()).toBe(0);
  });
});

describe("initModalDismiss", () => {
  it("closes popups from the close button", () => {
    initModalDismiss();
    closeBtn.click();
    expect(openCount()).toBe(0);
  });

  it("closes popups when the backdrop is clicked", () => {
    initModalDismiss();
    overlay.click();
    expect(openCount()).toBe(0);
  });

  it("keeps the popup open when its content is clicked", () => {
    initModalDismiss();
    content.click();
    expect(openCount()).toBe(2);
  });
});

describe("popup states", () => {
  it("shows the form and footer", () => {
    showModalForm(overlay, form, success);
    expect([form.style.display, success.style.display, footer.style.display]).toEqual([
      "block",
      "none",
      "flex",
    ]);
  });

  it("shows the success message and hides the footer", () => {
    showModalSuccess(overlay, form, success);
    expect([form.style.display, success.style.display, footer.style.display]).toEqual([
      "none",
      "block",
      "none",
    ]);
  });

  it("copes with popups that have no footer", () => {
    footer.remove();
    expect(() => setModalFooterDisplay(overlay, "none")).not.toThrow();
    expect(() => setModalFooterDisplay(null, "none")).not.toThrow();
  });
});
