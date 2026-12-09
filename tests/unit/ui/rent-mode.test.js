import { describe, expect, it } from "vitest";
import { highlightRentModeButton } from "../../../src/js/ui/rent-mode.js";

describe("highlightRentModeButton", () => {
  it("fills the selected button and clears the other one", () => {
    document.body.innerHTML = `<button id="daily"></button><button id="hourly"></button>`;
    const daily = document.getElementById("daily");
    const hourly = document.getElementById("hourly");

    highlightRentModeButton(hourly, daily);
    expect(hourly.style.background).toBe("var(--primary-dark)");
    expect(hourly.style.color).toBe("white");
    expect(daily.style.backgroundColor).toBe("transparent");
    expect(daily.style.color).toBe("var(--text-light)");

    highlightRentModeButton(daily, hourly);
    expect(daily.style.background).toBe("var(--primary-dark)");
    expect(hourly.style.backgroundColor).toBe("transparent");
  });
});
