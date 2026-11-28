import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS } from "@/features/search/schemas";
import { setFilters } from "@/features/search/utils/set-filters";

describe("setFilters", () => {
  it("keeps only the filters that are set", () => {
    expect(setFilters({ ...EMPTY_FILTERS, make: "Perodua", price_max: 45000, states: [] })).toEqual({
      make: "Perodua",
      price_max: 45000,
    });
  });
  it("is empty when no filter is set", () => {
    expect(setFilters(EMPTY_FILTERS)).toEqual({});
  });
});
