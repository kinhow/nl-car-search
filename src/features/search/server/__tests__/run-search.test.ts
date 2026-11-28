import { beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_FILTERS, type ParsedQuery, SearchResponseSchema } from "@/features/search/schemas";
import { clearCache, setCached } from "@/features/search/server/query-cache";
import { runSearch } from "@/features/search/server/run-search";
import { savedSearch } from "@/features/search/server/saved-searches";

// Demo mode makes no LLM calls, so these tests run the real pipeline for free.
// The queries have no preference, so the embedding model never loads.
beforeEach(() => {
  vi.stubEnv("DEMO_MODE", "1");
  clearCache();
});

describe("runSearch", () => {
  it("reads a simple query on the fast path", async () => {
    const r = await runSearch({ query: "Myvi kat Cheras bawah 45k" });
    expect(r.mode).toBe("fast-path");
    expect(r.total).toBeGreaterThan(0);
    for (const l of r.results) {
      expect(l).toMatchObject({ model: "Myvi", state: "Kuala Lumpur" });
      expect(l.price).toBeLessThanOrEqual(45000);
    }
  });

  it("uses a cached result before the fast path", async () => {
    const parsed: ParsedQuery = {
      ...EMPTY_FILTERS,
      make: "Honda",
      semantic_query: null,
      needs_clarification: false,
      clarifying_question: null,
      unsupported: [],
    };
    setCached("Myvi kat Cheras bawah 45k", parsed);
    const r = await runSearch({ query: "myvi kat cheras BAWAH 45k" });
    expect(r.mode).toBe("cached");
    expect(r.filters.make).toBe("Honda");
  });

  it("uses a saved Claude result for an example search", async () => {
    const q = "auto Honda under 80k, after 2018, near PJ";
    expect(savedSearch(q)).not.toBeNull();
    const r = await runSearch({ query: q });
    expect(r.mode).toBe("demo-saved");
    expect(r.filters).toMatchObject({ make: "Honda", price_max: 80000 });
  });

  it("returns a clarifying question with no results", async () => {
    const r = await runSearch({ query: "cheap car" });
    expect(r.clarifyingQuestion).toBeTruthy();
    expect(r.results).toEqual([]);
  });

  it("falls back to keywords for other queries and says so", async () => {
    const r = await runSearch({ query: "Myvi something sporty" });
    expect(r.mode).toBe("keyword-fallback");
    expect(r.filters.model).toBe("Myvi");
    expect(r.notes[0]).toMatch(/keyword/);
  });

  it("uses edited filters without reading the query", async () => {
    const r = await runSearch({ query: "anything", filters: { ...EMPTY_FILTERS, body: "pickup" } });
    expect(r.mode).toBe("edited");
    expect(r.results.every((l) => l.body === "pickup")).toBe(true);
    expect(r.timingMs.parse).toBeGreaterThanOrEqual(0);
  });

  it("sends a response that the page can parse", async () => {
    for (const query of ["Myvi kat Cheras bawah 45k", "cheap car", "Myvi something sporty"]) {
      const r = await runSearch({ query });
      expect(SearchResponseSchema.safeParse(JSON.parse(JSON.stringify(r))).success).toBe(true);
    }
  });
});
