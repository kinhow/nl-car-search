import type { SearchResult } from "../store";
import { matchBars } from "../utils/match-bars";
import { ResultCard } from "./result-card";

/** The listings for one search, 3 across on a wide screen. */
export function ResultGrid({ results }: { results: SearchResult["results"] }) {
  const scores = results.flatMap((r) => (r.score == null ? [] : [r.score]));
  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {results.map((l) => (
        <ResultCard key={l.id} listing={l} match={l.score == null ? null : matchBars({ score: l.score, scores })} />
      ))}
    </ul>
  );
}
