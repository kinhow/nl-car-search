import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ListingCard } from "@/features/listings/schemas";
import { EMPTY_FILTERS, type SearchResponse } from "@/features/search/schemas";
import { useSearchStore } from "@/features/search/store";

const response = (over: { query?: string; total?: number } = {}): SearchResponse => ({
  query: "Myvi",
  mode: "fast-path",
  demo: true,
  filters: { ...EMPTY_FILTERS, make: "Perodua", model: "Myvi" },
  semanticQuery: null,
  clarifyingQuestion: null,
  unsupported: [],
  notes: [],
  total: 0,
  results: [],
  timingMs: { parse: 0, rank: 0, total: 0 },
  ...over,
});
const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

// The network is the only thing that this test fakes. Each call gets the next answer.
function fakeFetch(answers: (() => Promise<Response>)[]) {
  const fetch = vi.fn((_url: string, init: RequestInit) => {
    const next = answers.shift() ?? (() => Promise.resolve(ok(response())));
    return new Promise<Response>((resolve, reject) => {
      init.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      next().then(resolve, reject);
    });
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}
const body = (fetch: ReturnType<typeof fakeFetch>, call: number) => JSON.parse(String(fetch.mock.calls[call][1].body));

beforeEach(() => useSearchStore.setState(useSearchStore.getInitialState()));
afterEach(() => vi.unstubAllGlobals());

describe("search store", () => {
  it("shows the result of a search and stops loading", async () => {
    fakeFetch([() => Promise.resolve(ok(response({ total: 11 })))]);
    await useSearchStore.getState().search({ query: "Myvi" });
    const state = useSearchStore.getState();
    expect(state.result?.total).toBe(11);
    expect(state.loading).toBe(false);
  });

  it("shows the server's error message", async () => {
    fakeFetch([
      () =>
        Promise.resolve(new Response(JSON.stringify({ error: "Search failed. Please try again." }), { status: 500 })),
    ]);
    await useSearchStore.getState().search({ query: "Myvi" });
    expect(useSearchStore.getState().error).toBe("Search failed. Please try again.");
  });

  it("says to check the connection when the request fails", async () => {
    fakeFetch([() => Promise.reject(new TypeError("Failed to fetch"))]);
    await useSearchStore.getState().search({ query: "Myvi" });
    expect(useSearchStore.getState().error).toMatch(/did not reach the server.*connection/);
  });

  it("never shows an old result after a newer search", async () => {
    let finishOld: (r: Response) => void = () => {};
    fakeFetch([() => new Promise((r) => (finishOld = r)), () => Promise.resolve(ok(response({ query: "new" })))]);
    const old = useSearchStore.getState().search({ query: "old" });
    await useSearchStore.getState().search({ query: "new" });
    finishOld(ok(response({ query: "old" })));
    await old;
    expect(useSearchStore.getState().result?.query).toBe("new");
    expect(useSearchStore.getState().loading).toBe(false);
  });

  it("searches again without the removed chip, and without the LLM", async () => {
    const fetch = fakeFetch([() => Promise.resolve(ok(response()))]);
    await useSearchStore.getState().search({ query: "Myvi" });
    await useSearchStore.getState().removeChip("make");
    expect(body(fetch, 1)).toMatchObject({ query: "Myvi", filters: { make: null, model: null } });
  });

  it("ignores a blank query", async () => {
    const fetch = fakeFetch([]);
    await useSearchStore.getState().submit("   ");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("opens and closes the Ask dialog for a listing", () => {
    const listing: ListingCard = {
      id: "L0002",
      title: "2020 Honda Jazz 1.5",
      make: "Honda",
      model: "Jazz",
      year: 2020,
      price: 34200,
      mileage: 79000,
      transmission: "auto",
      fuel: "petrol",
      body: "hatchback",
      seats: 5,
      cc: 1500,
      colour: "Blue",
      state: "Kuala Lumpur",
      area: "Wangsa Maju",
      description: "",
    };
    useSearchStore.getState().openAsk(listing);
    expect(useSearchStore.getState().asking).toBe(listing);
    useSearchStore.getState().closeAsk();
    expect(useSearchStore.getState().asking).toBeNull();
  });
});
