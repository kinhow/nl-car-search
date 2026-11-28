import { formatDuration } from "@/shared/utils/format-duration";
import { MODE_HELP, MODE_LABEL } from "../mode-text";
import type { SearchResult } from "../store";
import { setFilters } from "../utils/set-filters";

/** "What the AI did": a distance board that lists each step with its time, and the parsed JSON. */
export function AiPanel({ result }: { result: SearchResult }) {
  const t = result.timingMs;
  const network = Math.max(0, result.clientMs - t.total);
  const rows: { step: string; how: string; ms: number; sub?: boolean }[] = [
    { step: "Read the query", how: MODE_LABEL[result.mode], ms: t.parse },
    ...(result.mode === "llm"
      ? [
          { step: "First token from Claude", how: "Network and prompt", ms: result.timingMs.firstToken, sub: true },
          { step: "Claude writes the filters", how: "JSON output", ms: result.timingMs.output, sub: true },
        ]
      : []),
    {
      step: result.semanticQuery ? "Filter and rank by meaning" : "Filter and sort",
      how: result.semanticQuery ? "Local embeddings" : "Newest first",
      ms: t.rank,
    },
    { step: "Network and browser", how: "Request and response", ms: network },
  ];
  const parsed = {
    ...setFilters(result.filters),
    semantic_query: result.semanticQuery,
    unsupported: result.unsupported,
  };
  return (
    <details className="group mt-3">
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-md py-1 text-sm font-semibold text-accent hover:underline [&::-webkit-details-marker]:hidden">
        <span className="inline-block transition-transform group-open:rotate-90" aria-hidden="true">
          ▸
        </span>
        What the AI did
      </summary>
      <div className="sign mt-2 max-w-3xl">
        <div className="sign-inner p-4 sm:p-5">
          <p className="text-sm text-sign-ink/85">{MODE_HELP[result.mode]}</p>
          <table className="mt-3 w-full text-sm">
            <caption className="sr-only">Time for each step</caption>
            <tbody>
              {rows.map((r) => (
                <tr key={r.step} className="border-b border-sign-ink/15 last:border-0">
                  <th
                    scope="row"
                    className={`py-1.5 text-left font-semibold ${r.sub ? "pl-5 font-normal text-sign-ink/80" : ""}`}
                  >
                    {r.step}
                  </th>
                  <td className="py-1.5 text-sign-ink/70">{r.how}</td>
                  <td className="py-1.5 text-right font-bold">{formatDuration(r.ms)}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-sign-ink/70">
                <th scope="row" className="pt-2 text-left text-base font-extrabold">
                  Results in
                </th>
                <td />
                <td className="pt-2 text-right text-base font-extrabold">{formatDuration(result.clientMs)}</td>
              </tr>
            </tbody>
          </table>
          <pre className="mt-4 whitespace-pre-wrap break-words rounded-md bg-sign-deep p-3 font-mono text-xs leading-relaxed text-sign-ink/90">
            {JSON.stringify(parsed, null, 2)}
          </pre>
        </div>
      </div>
    </details>
  );
}
