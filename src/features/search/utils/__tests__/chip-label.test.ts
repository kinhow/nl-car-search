import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS } from "@/features/search/schemas";
import { chipLabel } from "@/features/search/utils/chip-label";

const f = (over: Partial<typeof EMPTY_FILTERS>) => ({ ...EMPTY_FILTERS, ...over });

describe("chipLabel", () => {
  it("is null for a filter that is not set", () => {
    expect(chipLabel({ key: "price_max", filters: EMPTY_FILTERS })).toBeNull();
  });
  it.each([
    ["price_min", f({ price_min: 30000 }), "From RM30,000"],
    ["price_max", f({ price_max: 45000 }), "Up to RM45,000"],
    ["year_min", f({ year_min: 2018 }), "2018 or newer"],
    ["year_max", f({ year_max: 2017 }), "2017 or older"],
    ["mileage_max", f({ mileage_max: 60000 }), "Under 60,000 km"],
    ["seats_min", f({ seats_min: 7 }), "7+ seats"],
    ["transmission", f({ transmission: "auto" }), "Automatic"],
    ["transmission", f({ transmission: "manual" }), "Manual"],
    ["fuel", f({ fuel: "ev" }), "Electric"],
    ["fuel", f({ fuel: "hybrid" }), "Hybrid"],
    ["body", f({ body: "suv" }), "SUV"],
    ["body", f({ body: "hatchback" }), "Hatchback"],
    ["states", f({ states: ["Selangor", "Kuala Lumpur"] }), "Selangor, Kuala Lumpur"],
    ["make", f({ make: "Honda" }), "Honda"],
  ] as const)("labels %s", (key, filters, label) => {
    expect(chipLabel({ key, filters })).toBe(label);
  });
});
