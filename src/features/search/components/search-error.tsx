"use client";

import { useSearchStore } from "../store";

/** The error from the last search, with what to do next. */
export function SearchError() {
  const error = useSearchStore((s) => s.error);
  if (!error) return null;
  return (
    <p role="alert" className="mt-8 rounded-lg bg-warn-soft p-4 text-sm text-warn">
      {error} Your query is still in the box. Press Search to try again.
    </p>
  );
}
