import type { AskResponse } from "../schemas";

const sourceName = (s: { id: string; title: string }) => (s.id === "listing" ? "This listing" : s.title);

/** One answer as a list of points. Each point shows where it comes from. In demo mode, the guide sections that match best. */
export function AnswerCard({ answer, stale }: { answer: AskResponse; stale: boolean }) {
  return (
    <div className={`mt-5 rounded-lg bg-background p-4 ${stale ? "opacity-50" : ""}`} aria-live="polite">
      {!answer.grounded && !answer.demo && (
        <p className="mb-2 text-sm font-bold text-warn">The listing and the guide don&apos;t answer this.</p>
      )}
      <ul className="space-y-2.5">
        {answer.points.map((p) => (
          <li key={p.text} className="flex gap-2.5 text-sm leading-relaxed">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-kerb" aria-hidden="true" />
            <span>
              {p.text}
              {p.sources.length > 0 && (
                <span className="mt-0.5 block text-xs text-muted">
                  <span className="sr-only">Source: </span>
                  {p.sources.map(sourceName).join(", ")}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {answer.demo && answer.retrieved.length > 0 && (
        <ul className="mt-3 list-disc pl-5 text-sm">
          {answer.retrieved.map((r) => (
            <li key={r.id}>
              {r.title} <span className="text-xs text-muted">({r.score})</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
