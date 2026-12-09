/** Closes every open popup. */
export function closeAllModals() {
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.classList.remove("active");
  });
}

/** Closes popups from their close buttons and by clicking the dark backdrop. */
export function initModalDismiss() {
  document.querySelectorAll(".modal-close").forEach((btn) => {
    btn.addEventListener("click", () => closeAllModals());
  });

  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeAllModals();
    });
  });
}

/**
 * Shows or hides a popup's footer. Not every popup has one: the List an Asset
 * popup on the home and marketplace pages keeps its buttons inside the form.
 */
export function setModalFooterDisplay(modal, display) {
  const footer = modal && modal.querySelector(".modal-footer");
  if (footer) footer.style.display = display;
}

/** Shows a popup's form and hides its success message. */
export function showModalForm(modal, formContent, successContent) {
  formContent.style.display = "block";
  successContent.style.display = "none";
  setModalFooterDisplay(modal, "flex");
}

/** Hides a popup's form and shows its success message. */
export function showModalSuccess(modal, formContent, successContent) {
  formContent.style.display = "none";
  successContent.style.display = "block";
  setModalFooterDisplay(modal, "none");
}
