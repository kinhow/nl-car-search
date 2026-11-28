import { describe, expect, it } from "vitest";
import { LISTINGS } from "@/features/listings/server/listings";
import { EMPTY_FILTERS } from "@/features/search/schemas";
import { applyFilters } from "@/features/search/server/apply-filters";

describe("applyFilters", () => {
  it("respects every bound", () => {
    const f = { ...EMPTY_FILTERS, make: "Honda", price_max: 80000, year_min: 2018, states: ["Selangor" as const] };
    const out = applyFilters(LISTINGS, f);
    expect(out.length).toBeGreaterThan(0);
    for (const l of out) {
      expect(l.make).toBe("Honda");
      expect(l.price).toBeLessThanOrEqual(80000);
      expect(l.year).toBeGreaterThanOrEqual(2018);
      expect(l.state).toBe("Selangor");
    }
  });

  it("returns everything with no filters", () => {
    expect(applyFilters(LISTINGS, EMPTY_FILTERS)).toHaveLength(LISTINGS.length);
  });
});
