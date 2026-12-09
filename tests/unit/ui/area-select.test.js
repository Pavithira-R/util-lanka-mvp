import { describe, expect, it } from "vitest";
import { populateAreaSelect, populateAreaSelects } from "../../../src/js/ui/area-select.js";

const optionValues = (select) => Array.from(select.options).map((o) => o.value);

function searchSelect(id = "search-location") {
  document.body.innerHTML = `<select id="${id}"><option value="">All Locations</option></select>`;
  return document.getElementById(id);
}

describe("populateAreaSelect", () => {
  it("groups towns by district", () => {
    const select = searchSelect();
    populateAreaSelect(select, true);
    expect(Array.from(select.querySelectorAll("optgroup")).map((g) => g.label)).toEqual([
      "Jaffna District",
      "Kilinochchi District",
      "Mannar District",
      "Mullaitivu District",
      "Vavuniya District",
    ]);
  });

  it("keeps 'All Locations' and adds a whole-district option to search selects", () => {
    const select = searchSelect();
    populateAreaSelect(select, true);
    const values = optionValues(select);
    expect(values[0]).toBe("");
    expect(values.slice(1, 4)).toEqual(["district:Jaffna", "town:Jaffna", "town:Nallur"]);
    expect(select.options[1].text).toBe("All of Jaffna District");
  });

  it("uses plain town names for the listing form", () => {
    document.body.innerHTML = `<select id="form"><option value="">Choose</option></select>`;
    const select = document.getElementById("form");
    populateAreaSelect(select, false);
    const values = optionValues(select);
    expect(values).not.toContain("");
    expect(values.slice(0, 2)).toEqual(["Jaffna", "Nallur"]);
    expect(values.some((v) => v.startsWith("district:"))).toBe(false);
  });

  it("can be filled again without duplicating options", () => {
    const select = searchSelect();
    populateAreaSelect(select, true);
    const count = select.options.length;
    populateAreaSelect(select, true);
    expect(select.options.length).toBe(count);
  });

  it("does nothing when the select is missing", () => {
    expect(() => populateAreaSelect(null, true)).not.toThrow();
  });
});

describe("populateAreaSelects", () => {
  it("fills the location selects that are on the page", () => {
    document.body.innerHTML = `
      <select id="market-location"><option value="">All Locations</option></select>
      <select id="listing-location-select"></select>`;
    populateAreaSelects();
    expect(optionValues(document.getElementById("market-location"))).toContain("district:Mannar");
    expect(optionValues(document.getElementById("listing-location-select"))).toContain("Mannar");
  });
});
