import "server-only";
import { warmEmbeddings } from "@/features/embeddings/server/embeddings";
import { rankBySimilarity } from "@/features/embeddings/server/vector-index";
import { LISTINGS, toCard } from "@/features/listings/server/listings";
import {
  EMPTY_FILTERS,
  type Filters,
  type OTHER_MODES,
  type ParsedQuery,
  type SearchResponse,
} from "@/features/search/schemas";
import { applyFilters, defaultSort } from "@/features/search/server/apply-filters";
import { fastPath } from "@/features/search/server/fast-path";
import { keywordFilters } from "@/features/search/server/keyword-search";
import { ParseError, parseQueryDetailed } from "@/features/search/server/parse-query";
import { getCached, setCached } from "@/features/search/server/query-cache";
import { savedSearch } from "@/features/search/server/saved-searches";
import { sanitize } from "@/features/search/server/validate";
import { isDemo } from "@/shared/server/demo-mode";
import { errorMessage } from "@/shared/utils/error-message";

const PAGE = 24;

/** How the query was read. Only an AI search has the LLM time split. */
type Read = { mode: "llm"; llm: { firstToken: number; output: number } } | { mode: (typeof OTHER_MODES)[number] };

/** The whole pipeline: query → filters (cache, fast path or LLM) → guardrails → hard filters → semantic rank.
 *  Pass `filters` to skip reading the query (the user edited the chips by hand). */
export async function runSearch(input: {
  query: string;
  filters?: Filters;
  semanticQuery?: string | null;
}): Promise<SearchResponse> {
  const t0 = performance.now();
  let read: Read;
  let filters: Filters;
  let semanticQuery: string | null = input.semanticQuery ?? null;
  let clarifyingQuestion: string | null = null;
  let unsupported: string[] = [];
  const notes: string[] = [];

  const demo = isDemo();
  const applyParsed = (parsed: ParsedQuery) => {
    const clean = sanitize(parsed);
    notes.push(...clean.notes);
    semanticQuery = parsed.semantic_query;
    clarifyingQuestion = parsed.needs_clarification ? parsed.clarifying_question : null;
    unsupported = parsed.unsupported;
    return clean.filters;
  };

  const cached = input.filters ? null : getCached(input.query);
  const saved = input.filters || cached || !demo ? null : savedSearch(input.query);
  const fast = input.filters || cached || saved ? null : fastPath(input.query);

  if (input.filters) {
    read = { mode: "edited" };
    filters = { ...EMPTY_FILTERS, ...input.filters };
  } else if (cached) {
    read = { mode: "cached" };
    filters = applyParsed(cached);
  } else if (saved) {
    read = { mode: "demo-saved" };
    filters = applyParsed(saved);
  } else if (fast) {
    read = { mode: "fast-path" };
    filters = fast;
    semanticQuery = null;
  } else if (demo) {
    read = { mode: "keyword-fallback" };
    filters = keywordFilters(input.query);
    notes.push(
      "Demo mode: the AI search is off, so basic keyword matching was used. Pick an example search to see a saved Claude result.",
    );
  } else {
    // The cold load of the embedding model takes about 2 s. Overlap it with the LLM call.
    warmEmbeddings();
    try {
      const { output, timing } = await parseQueryDetailed(input.query);
      read = { mode: "llm", llm: { firstToken: timing.firstTokenMs, output: timing.outputMs } };
      setCached(input.query, output);
      filters = applyParsed(output);
    } catch (err) {
      if (!(err instanceof ParseError)) throw err;
      read = { mode: "keyword-fallback" };
      filters = keywordFilters(input.query);
      notes.push(`Smart search is unavailable (${err.message}), so basic keyword matching was used.`);
    }
  }
  const t1 = performance.now();

  let total = 0;
  let results: SearchResponse["results"] = [];
  if (!clarifyingQuestion) {
    const matches = applyFilters(LISTINGS, filters);
    total = matches.length;
    if (semanticQuery && matches.length > 0) {
      try {
        const ranked = await rankBySimilarity({ candidates: matches, semanticQuery });
        results = ranked.slice(0, PAGE).map((r) => ({ ...toCard(r.listing), score: Number(r.score.toFixed(3)) }));
      } catch (err) {
        notes.push(`Couldn't rank by "${semanticQuery}" (${errorMessage(err)}), so results are sorted by year.`);
        results = [...matches].sort(defaultSort).slice(0, PAGE).map(toCard);
      }
    } else {
      results = [...matches].sort(defaultSort).slice(0, PAGE).map(toCard);
    }
  }

  const t2 = performance.now();
  const timing = { parse: ms(t1 - t0), rank: ms(t2 - t1), total: ms(t2 - t0) };
  const base = {
    query: input.query,
    demo,
    filters,
    semanticQuery,
    clarifyingQuestion,
    unsupported,
    notes,
    total,
    results,
  };
  return read.mode === "llm"
    ? { ...base, mode: "llm", timingMs: { ...timing, ...read.llm } }
    : { ...base, mode: read.mode, timingMs: timing };
}

const ms = (n: number) => Math.round(n);
