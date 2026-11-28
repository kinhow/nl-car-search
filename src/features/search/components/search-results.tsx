"use client";

import { useSearchStore } from "../store";
import { AiPanel } from "./ai-panel";
import { ClarifyForm } from "./clarify-form";
import { FilterChips } from "./filter-chips";
import { ResultGrid } from "./result-grid";
import { ResultSummary } from "./result-summary";
import { SearchNotes } from "./search-notes";

/** Everything below the search box after a search. Old results dim while a new search runs. */
export function SearchResults() {
  const result = useSearchStore((s) => s.result);
  const loading = useSearchStore((s) => s.loading);
  if (!result) return null;
  return (
    <section className="mt-8" aria-busy={loading}>
      {result.clarifyingQuestion ? (
        <ClarifyForm query={result.query} question={result.clarifyingQuestion} />
      ) : (
        <div className={loading ? "pointer-events-none opacity-45 transition-opacity" : "transition-opacity"}>
          <FilterChips result={result} />
          <SearchNotes unsupported={result.unsupported} notes={result.notes} />
          <ResultSummary result={result} />
          <AiPanel result={result} />
          {result.results.length > 0 ? (
            <ResultGrid results={result.results} />
          ) : (
            <p className="mt-8 max-w-xl text-base">
              No cars match all of these filters. Remove a yellow filter above to see more cars.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
