"use client";

import { useSearchStore } from "../store";

/** Tells screen readers when a search starts and how many cars match. */
export function SearchStatus() {
  const loading = useSearchStore((s) => s.loading);
  const total = useSearchStore((s) => s.result?.total);
  return (
    <p className="sr-only" aria-live="polite">
      {loading ? "Searching" : total != null ? `${total} cars match` : ""}
    </p>
  );
}
