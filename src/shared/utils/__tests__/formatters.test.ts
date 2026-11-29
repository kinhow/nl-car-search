import { describe, expect, it } from "vitest";
import { capitalize } from "@/shared/utils/capitalize";
import { formatDuration } from "@/shared/utils/format-duration";
import { formatKm } from "@/shared/utils/format-km";
import { formatPercent } from "@/shared/utils/format-percent";
import { formatRinggit } from "@/shared/utils/format-ringgit";

describe("formatRinggit", () => {
  it("writes RM with thousands separators", () => {
    expect(formatRinggit(38900)).toBe("RM38,900");
  });
});

describe("formatKm", () => {
  it("writes km with thousands separators", () => {
    expect(formatKm(120500)).toBe("120,500 km");
  });
});

describe("formatDuration", () => {
  it("writes ms under 1 second", () => {
    expect(formatDuration(96)).toBe("96 ms");
  });
  it("writes seconds with 2 decimals from 1 second", () => {
    expect(formatDuration(1970)).toBe("1.97 s");
  });
  it("writes exactly 1 second as seconds", () => {
    expect(formatDuration(1000)).toBe("1.00 s");
  });
});

describe("capitalize", () => {
  it("makes the first letter upper case", () => {
    expect(capitalize("hybrid")).toBe("Hybrid");
  });
  it("leaves an empty string empty", () => {
    expect(capitalize("")).toBe("");
  });
});

describe("formatPercent", () => {
  it("rounds a share to 1 decimal place", () => {
    expect(formatPercent(0.978494623655914)).toBe("97.8%");
  });
  it("drops the decimal for a whole number", () => {
    expect(formatPercent(1)).toBe("100%");
  });
});
