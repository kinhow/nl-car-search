"use client";

import { useSearchStore } from "../store";

/** Asks one question when the query is too open to search. The answer is added to the query. */
export function ClarifyForm({ query, question }: { query: string; question: string }) {
  const submit = useSearchStore((s) => s.submit);
  return (
    <form
      className="max-w-2xl rounded-xl border-l-8 border-kerb bg-surface p-5"
      onSubmit={(e) => {
        e.preventDefault();
        // The input holds its own value. FormData reads it, so no state is needed.
        const answer = String(new FormData(e.currentTarget).get("answer") ?? "").trim();
        if (answer) void submit(`${query}, ${answer}`);
      }}
    >
      <p className="text-lg font-bold">{question}</p>
      <p className="mt-1 text-sm text-muted">
        Your query was too open to search. Add one detail, such as a budget or what the car is for.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          name="answer"
          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2"
          placeholder="For example: under 50k, for Grab"
          aria-label="Your answer"
        />
        <button type="submit" className="rounded-lg bg-sign px-5 py-2 font-bold text-sign-ink">
          Continue
        </button>
      </div>
    </form>
  );
}
