import { create } from "zustand";
import type { ListingCard } from "@/features/listings/schemas";
import { errorMessage } from "@/shared/utils/error-message";
import { readApi } from "@/shared/utils/read-api";
import { type FilterKey, type Filters, type SearchResponse, SearchResponseSchema } from "./schemas";
import { clearFilter } from "./utils/clear-filter";

/** A search response, plus the time from the click to the result in the browser. */
export type SearchResult = SearchResponse & { clientMs: number };
type SearchBody = { query: string; filters?: Filters; semanticQuery?: string | null };

interface SearchState {
  /** The text in the search box. */
  query: string;
  result: SearchResult | null;
  loading: boolean;
  error: string | null;
  /** The listing in the Ask dialog, or null when the dialog is closed. */
  asking: ListingCard | null;
  setQuery: (query: string) => void;
  /** Starts a search from the search box and puts the query in the URL. */
  submit: (query: string) => Promise<void>;
  search: (body: SearchBody) => Promise<void>;
  removeChip: (key: FilterKey) => Promise<void>;
  stopRanking: () => Promise<void>;
  openAsk: (listing: ListingCard) => void;
  closeAsk: () => void;
  /** Reads ?q= from the URL: on page load and on Back or Forward. */
  loadFromUrl: () => void;
}

// The request in flight. A new search stops it, so an old answer never replaces a new one.
let inFlight: AbortController | null = null;

export const useSearchStore = create<SearchState>()((set, get) => ({
  query: "",
  result: null,
  loading: false,
  error: null,
  asking: null,

  setQuery: (query) => set({ query }),

  submit: async (raw) => {
    const query = raw.trim();
    if (!query) return;
    set({ query });
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("q", query);
      window.history.pushState(null, "", url);
    }
    await get().search({ query });
  },

  search: async (body) => {
    inFlight?.abort();
    const ctrl = new AbortController();
    inFlight = ctrl;
    set({ loading: true, error: null });
    const t0 = performance.now();
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      const out = await readApi({ res, schema: SearchResponseSchema });
      if (ctrl.signal.aborted) return;
      if (out.ok) set({ result: { ...out.data, clientMs: Math.round(performance.now() - t0) } });
      else set({ error: out.error });
    } catch (e) {
      // A newer search stopped this one: nothing to show.
      if (ctrl.signal.aborted) return;
      set({ error: `The search did not reach the server (${errorMessage(e)}). Check your connection and try again.` });
    } finally {
      if (inFlight === ctrl) {
        inFlight = null;
        set({ loading: false });
      }
    }
  },

  removeChip: async (key) => {
    const { result } = get();
    if (!result) return;
    await get().search({
      query: result.query,
      filters: clearFilter({ filters: result.filters, key }),
      semanticQuery: result.semanticQuery,
    });
  },

  stopRanking: async () => {
    const { result } = get();
    if (!result) return;
    await get().search({ query: result.query, filters: result.filters, semanticQuery: null });
  },

  openAsk: (listing) => set({ asking: listing }),
  closeAsk: () => set({ asking: null }),

  loadFromUrl: () => {
    const query = new URLSearchParams(window.location.search).get("q")?.trim() ?? "";
    set({ query });
    if (query) {
      void get().search({ query });
      return;
    }
    inFlight?.abort();
    inFlight = null;
    set({ result: null, loading: false, error: null });
  },
}));

// In the browser only: the URL is where a search starts. zustand renders the
// first state during hydration, so the page HTML from the server still matches.
if (typeof window !== "undefined") {
  useSearchStore.getState().loadFromUrl();
  window.addEventListener("popstate", () => useSearchStore.getState().loadFromUrl());
}
