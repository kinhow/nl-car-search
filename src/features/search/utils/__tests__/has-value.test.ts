import { describe, expect, it } from "vitest";
import { hasValue } from "@/features/search/utils/has-value";

describe("hasValue", () => {
  it("is false for an empty filter", () => {
    expect([hasValue(null), hasValue([])]).toEqual([false, false]);
  });
  it("is true for a set filter, including 0", () => {
    expect([hasValue("Honda"), hasValue(0), hasValue(["Johor"])]).toEqual([true, true, true]);
  });
});
