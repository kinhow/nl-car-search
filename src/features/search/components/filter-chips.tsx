"use client";

import type { FilterKey } from "../schemas";
import { type SearchResult, useSearchStore } from "../store";
import { chipLabel } from "../utils/chip-label";

const CHIP_ORDER: FilterKey[] = [
  "make",
  "model",
  "body",
  "fuel",
  "transmission",
  "price_min",
  "price_max",
  "year_min",
  "year_max",
  "mileage_max",
  "seats_min",
  "states",
];

/** One yellow chip for each filter, and an outlined chip for the preference. Each chip can be removed. */
export function FilterChips({ result }: { result: SearchResult }) {
  const removeChip = useSearchStore((s) => s.removeChip);
  const stopRanking = useSearchStore((s) => s.stopRanking);
  const { filters, semanticQuery } = result;
  const chips = CHIP_ORDER.flatMap((key) => {
    const label = chipLabel({ key, filters });
    // The model chip shows the make too, so the make has no chip of its own.
    if (!label || (key === "make" && filters.model)) return [];
    return [{ key, text: key === "model" ? `${filters.make} ${label}` : label }];
  });
  if (chips.length === 0 && !semanticQuery) {
    return <p className="text-sm text-muted">No filters. All cars are shown, newest first.</p>;
  }
  // Remount on each new result, so the chips drop in again.
  const runKey = `${result.query}|${result.mode}|${result.clientMs}`;
  return (
    <ul key={runKey} className="flex flex-wrap items-center gap-2" aria-label="Filters">
      {chips.map((c, i) => (
        <li
          key={c.key}
          className="tab-in inline-flex items-center rounded-md bg-kerb pl-3 text-sm font-bold text-kerb-ink"
          style={{ animationDelay: `${i * 45}ms` }}
        >
          {c.text}
          <button
            type="button"
            onClick={() => void removeChip(c.key === "model" ? "make" : c.key)}
            aria-label={`Remove ${c.text}`}
            className="ml-1 rounded-r-md px-2.5 py-1.5 hover:bg-black/10"
          >
            ×
          </button>
        </li>
      ))}
      {semanticQuery && (
        <li
          className="tab-in inline-flex items-center rounded-md border-2 border-kerb bg-surface pl-3 text-sm"
          style={{ animationDelay: `${chips.length * 45}ms` }}
        >
          <span>
            <span className="text-muted">Ranked by</span> <span className="font-semibold">{semanticQuery}</span>
          </span>
          <button
            type="button"
            onClick={() => void stopRanking()}
            aria-label="Stop ranking by this preference"
            className="ml-1 px-2.5 py-1.5 text-muted hover:text-foreground"
          >
            ×
          </button>
        </li>
      )}
    </ul>
  );
}
