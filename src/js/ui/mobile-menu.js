const MENU_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
const CLOSE_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

/**
 * Opens and closes the mobile navigation drawer. It also closes when the user
 * clicks outside it and, with `closeOnLinkClick`, when a menu link is clicked.
 */
export function initMobileMenu({ closeOnLinkClick = false } = {}) {
  const menuToggle = document.getElementById("menu-toggle-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const header = document.querySelector(".header");
  if (!menuToggle || !mobileMenu) return;

  const closeMenu = () => {
    mobileMenu.classList.remove("active");
    header.classList.remove("menu-open");
    menuToggle.innerHTML = MENU_ICON;
  };

  menuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = mobileMenu.classList.toggle("active");
    header.classList.toggle("menu-open", isOpen);
    menuToggle.innerHTML = isOpen ? CLOSE_ICON : MENU_ICON;
  });

  document.addEventListener("click", (e) => {
    if (!mobileMenu.contains(e.target) && e.target !== menuToggle) closeMenu();
  });

  if (closeOnLinkClick) {
    mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  }
}
