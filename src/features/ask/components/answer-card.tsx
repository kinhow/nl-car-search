import type { AskResponse } from "../schemas";

/** One grounded answer, with its sources. In demo mode, the guide sections that match best. */
export function AnswerCard({ answer, stale }: { answer: AskResponse; stale: boolean }) {
  return (
    <div className={`mt-5 rounded-lg bg-background p-4 ${stale ? "opacity-50" : ""}`} aria-live="polite">
      {!answer.grounded && !answer.demo && (
        <p className="mb-2 text-sm font-bold text-warn">The listing and the guide don&apos;t answer this.</p>
      )}
      <p className="text-sm leading-relaxed">{answer.answer}</p>
      {answer.citations.length > 0 && (
        <p className="mt-3 text-xs text-muted">
          Sources: {answer.citations.map((c) => (c.id === "listing" ? "this listing" : c.title)).join(", ")}
        </p>
      )}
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
