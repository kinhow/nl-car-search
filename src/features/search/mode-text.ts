import type { SearchMode } from "./schemas";

/** User-facing names for how the query was read. Same words as GLOSSARY.md. */
export const MODE_LABEL: Record<SearchMode, string> = {
  llm: "AI search",
  cached: "Cached result",
  "fast-path": "Fast path",
  "demo-saved": "Saved Claude result (demo mode)",
  "keyword-fallback": "Keyword fallback",
  edited: "Your edited filters",
};

/** One sentence for each mode, in the "What the AI did" panel. */
export const MODE_HELP: Record<SearchMode, string> = {
  llm: "Claude Haiku read the query into filters and a preference.",
  cached: "This query was read before, so the same filters were used again without the LLM.",
  "fast-path": "Every word was a make, model, place, price or year, so the query was read without the LLM.",
  "demo-saved": "Demo mode makes no paid calls. This is a real Claude result, recorded earlier.",
  "keyword-fallback": "The LLM was not used, so only basic keywords were read.",
  edited: "You removed a filter, so the query was not read again.",
};
