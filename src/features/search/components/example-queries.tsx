"use client";

import { EXAMPLES } from "../examples";
import { useSearchStore } from "../store";

/** Example queries under the search box. A click runs the search. */
export function ExampleQueries() {
  const submit = useSearchStore((s) => s.submit);
  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-2 text-sm">
      <span className="text-muted">Try</span>
      {EXAMPLES.map((ex) => (
        <button
          key={ex}
          type="button"
          onClick={() => void submit(ex)}
          className="text-left text-foreground underline decoration-border decoration-2 underline-offset-4 hover:decoration-kerb"
        >
          {ex}
        </button>
      ))}
    </div>
  );
}
