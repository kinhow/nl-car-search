import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS, type ParsedQuery } from "@/features/search/schemas";
import { clearCache, getCached, setCached } from "@/features/search/server/query-cache";

describe("query cache", () => {
  it("matches a query with other case and spaces", () => {
    clearCache();
    const p: ParsedQuery = {
      ...EMPTY_FILTERS,
      semantic_query: null,
      needs_clarification: false,
      clarifying_question: null,
      unsupported: [],
    };
    setCached("Good for Grab", p);
    expect(getCached("  good  for GRAB ")).toBe(p);
    expect(getCached("good for taxi")).toBeNull();
  });

  it("keeps at most 500 queries and drops the one used longest ago", () => {
    clearCache();
    const p: ParsedQuery = {
      ...EMPTY_FILTERS,
      semantic_query: null,
      needs_clarification: false,
      clarifying_question: null,
      unsupported: [],
    };
    for (let i = 0; i < 500; i++) setCached(`q${i}`, p);
    getCached("q0"); // q0 is now the newest, so q1 is the oldest
    setCached("q500", p);
    expect(getCached("q0")).toBe(p);
    expect(getCached("q1")).toBeNull();
    expect(getCached("q500")).toBe(p);
  });
});
