import { beforeEach, describe, expect, it } from "vitest";
import { initMobileMenu } from "../../../src/js/ui/mobile-menu.js";

let header, toggle, menu, link, outside;

beforeEach(() => {
  document.body.innerHTML = `
    <header class="header"><button id="menu-toggle-btn"></button></header>
    <nav id="mobile-menu"><a href="#listings">Listings</a></nav>
    <main id="outside"></main>`;
  header = document.querySelector(".header");
  toggle = document.getElementById("menu-toggle-btn");
  menu = document.getElementById("mobile-menu");
  link = menu.querySelector("a");
  outside = document.getElementById("outside");
});

const isOpen = () => menu.classList.contains("active");

describe("initMobileMenu", () => {
  it("opens and closes the menu from the toggle button", () => {
    initMobileMenu();
    toggle.click();
    expect(isOpen()).toBe(true);
    expect(header.classList.contains("menu-open")).toBe(true);
    expect(toggle.innerHTML).toContain('x1="18" y1="6"'); // close icon

    toggle.click();
    expect(isOpen()).toBe(false);
    expect(header.classList.contains("menu-open")).toBe(false);
  });

  it("closes when the user clicks outside the menu", () => {
    initMobileMenu();
    toggle.click();
    outside.click();
    expect(isOpen()).toBe(false);
    expect(toggle.innerHTML).toContain('x1="3" y1="12"'); // menu icon
  });

  it("stays open when the user clicks inside the menu", () => {
    initMobileMenu();
    toggle.click();
    menu.click();
    expect(isOpen()).toBe(true);
  });

  it("closes when a link is clicked, if asked to", () => {
    initMobileMenu({ closeOnLinkClick: true });
    toggle.click();
    link.click();
    expect(isOpen()).toBe(false);
  });

  it("stays open when a link is clicked by default", () => {
    initMobileMenu();
    toggle.click();
    link.click();
    expect(isOpen()).toBe(true);
  });

  it("does nothing on pages without a mobile menu", () => {
    document.body.innerHTML = "";
    expect(() => initMobileMenu()).not.toThrow();
  });
});
