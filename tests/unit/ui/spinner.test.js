import { describe, expect, it } from "vitest";
import { showButtonSpinner, spinnerHtml } from "../../../src/js/ui/spinner.js";

describe("spinnerHtml", () => {
  it("shows a spinning icon followed by the label", () => {
    const html = spinnerHtml("Publishing...");
    expect(html).toContain('class="spinner"');
    expect(html).toContain("animation: spin");
    expect(html.endsWith(" Publishing...")).toBe(true);
  });

  it("is 20px by default and can be resized", () => {
    expect(spinnerHtml("x")).toContain('width="20" height="20"');
    expect(spinnerHtml("x", { size: 18 })).toContain('width="18" height="18"');
  });

  it("lines the icon up with text when inline", () => {
    expect(spinnerHtml("x")).not.toContain("vertical-align");
    expect(spinnerHtml("x", { inline: true })).toContain("vertical-align: middle");
  });
});

describe("showButtonSpinner", () => {
  it("disables the button while busy and restores it afterwards", () => {
    document.body.innerHTML = `<button id="btn"><b>Send</b></button>`;
    const button = document.getElementById("btn");

    const restore = showButtonSpinner(button, "Sending...");
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain("Sending...");

    restore();
    expect(button.disabled).toBe(false);
    expect(button.innerHTML).toBe("<b>Send</b>");
  });
});
