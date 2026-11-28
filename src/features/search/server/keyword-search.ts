import "server-only";
import { CATALOG, STATES } from "@/features/listings/catalog";
import { EMPTY_FILTERS, type Filters } from "@/features/search/schemas";

// ── Keyword fallback ──────────────────────────────────────────────────────────
// Used when the LLM is unavailable or returns something unusable. Deliberately
// simple: it only catches makes, models, states and "under RM Nk".

const lower = (s: string) => s.toLowerCase();

export function keywordFilters(query: string): Filters {
  const q = ` ${lower(query)} `;
  const f: Filters = { ...EMPTY_FILTERS, states: [] };
  for (const c of CATALOG) {
    if (q.includes(` ${lower(c.model)} `) || q.includes(` ${lower(c.model).replace(/[- ]/g, "")} `)) {
      f.make = c.make;
      f.model = c.model;
      break;
    }
    if (q.includes(` ${lower(c.make)} `)) f.make = c.make;
  }
  for (const s of STATES) if (q.includes(lower(s))) f.states.push(s);
  if (/\bauto(matic)?\b/.test(q)) f.transmission = "auto";
  if (/\bmanual\b/.test(q)) f.transmission = "manual";
  const under = q.match(/(?:under|below|bawah|<)\s*(?:rm\s*)?(\d+(?:\.\d+)?)\s*(k)?/);
  if (under) f.price_max = Math.round(Number(under[1]) * (under[2] || Number(under[1]) < 1000 ? 1000 : 1));
  return f;
}
