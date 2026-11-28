import { describe, expect, it } from "vitest";
import { clearFilter } from "@/features/search/utils/clear-filter";
import { EMPTY_FILTERS, type Filters } from "@/features/search/schemas";

const f: Filters = { ...EMPTY_FILTERS, make: "Perodua", model: "Myvi", price_max: 45000, states: ["Selangor"] };

describe("clearFilter", () => {
  it("clears one filter and keeps the others", () => {
    expect(clearFilter({ filters: f, key: "price_max" })).toEqual({ ...f, price_max: null });
  });
  it("clears the model with the make", () => {
    expect(clearFilter({ filters: f, key: "make" })).toMatchObject({ make: null, model: null, price_max: 45000 });
  });
  it("empties the states", () => {
    expect(clearFilter({ filters: f, key: "states" }).states).toEqual([]);
  });
});
