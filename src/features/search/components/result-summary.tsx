import { formatDuration } from "@/shared/utils/format-duration";
import { MODE_LABEL } from "../mode-text";
import type { SearchResult } from "../store";

/** How many cars match, the time to results, and how the query was read. */
export function ResultSummary({ result }: { result: SearchResult }) {
  return (
    <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b-2 border-border pb-3">
      <p className="text-lg">
        <strong className="font-extrabold">{result.total.toLocaleString()}</strong>{" "}
        {result.total === 1 ? "car matches" : "cars match"}
        {result.total > result.results.length && (
          <span className="text-muted">, top {result.results.length} shown</span>
        )}
      </p>
      <p className="text-sm text-muted">
        Results in <strong className="font-bold text-foreground">{formatDuration(result.clientMs)}</strong>
        <span className="mx-2 text-border" aria-hidden="true">
          |
        </span>
        {MODE_LABEL[result.mode]}
      </p>
    </div>
  );
}
