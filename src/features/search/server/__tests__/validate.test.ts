import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS, type ParsedQuery } from "@/features/search/schemas";
import { sanitize } from "@/features/search/server/validate";

const parsed = (over: Partial<ParsedQuery>): ParsedQuery => ({
  ...EMPTY_FILTERS,
  semantic_query: null,
  needs_clarification: false,
  clarifying_question: null,
  unsupported: [],
  ...over,
});

describe("sanitize", () => {
  it("fills the make from the model", () => {
    expect(sanitize(parsed({ model: "Myvi" })).filters.make).toBe("Perodua");
  });

  it("drops a model that doesn't belong to the make", () => {
    const { filters, notes } = sanitize(parsed({ make: "Honda", model: "Myvi" }));
    expect(filters.model).toBeNull();
    expect(filters.make).toBe("Honda");
    expect(notes[0]).toMatch(/isn't a real combination/);
  });

  it("swaps reversed price ranges", () => {
    const { filters } = sanitize(parsed({ price_min: 80000, price_max: 50000 }));
    expect([filters.price_min, filters.price_max]).toEqual([50000, 80000]);
  });

  it("reads small prices as thousands", () => {
    expect(sanitize(parsed({ price_max: 80 })).filters.price_max).toBe(80000);
  });

  it("ignores impossible years", () => {
    expect(sanitize(parsed({ year_min: 2035 })).filters.year_min).toBeNull();
  });
});
