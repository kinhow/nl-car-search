import { describe, expect, it } from "vitest";
import { keywordFilters } from "@/features/search/server/keyword-search";

describe("keywordFilters (fallback)", () => {
  it("catches model, state and budget", () => {
    const f = keywordFilters("auto myvi bawah 40k selangor");
    expect(f).toMatchObject({
      make: "Perodua",
      model: "Myvi",
      transmission: "auto",
      price_max: 40000,
      states: ["Selangor"],
    });
  });

  it("handles hyphenated models written without the hyphen", () => {
    expect(keywordFilters("honda crv").model).toBe("CR-V");
  });
});
