import { describe, expect, it } from "vitest";
import { isValidNic } from "../../../src/js/core/validation.js";

describe("isValidNic", () => {
  it.each(["951234567V", "951234567v", "951234567X", "951234567x"])(
    "accepts the old format %s",
    (nic) => {
      expect(isValidNic(nic)).toBe(true);
    },
  );

  it("accepts the new 12-digit format", () => {
    expect(isValidNic("199512345678")).toBe(true);
  });

  it.each([
    ["an empty value", ""],
    ["too few digits", "12345"],
    ["8 digits and a letter", "95123456V"],
    ["10 digits and a letter", "9512345678V"],
    ["a letter other than V or X", "951234567A"],
    ["11 digits", "19951234567"],
    ["13 digits", "1995123456789"],
    ["a letter inside the digits", "95123A567V"],
    ["surrounding spaces", " 951234567V "],
  ])("rejects %s", (_, nic) => {
    expect(isValidNic(nic)).toBe(false);
  });
});
