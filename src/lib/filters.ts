import type { FilterKey, Filters } from "./types";

/** Filters without `key`. Removing the make also removes the model, because a model needs its make. */
export function clearFilter({ filters, key }: { filters: Filters; key: FilterKey }): Filters {
  if (key === "states") return { ...filters, states: [] };
  const next = { ...filters };
  // Type-checks only while every other filter can be null. A new filter that can't be null fails here.
  next[key] = null;
  if (key === "make") next.model = null;
  return next;
}

export const hasValue = (v: Filters[FilterKey]) => (Array.isArray(v) ? v.length > 0 : v != null);
