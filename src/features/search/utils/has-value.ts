import type { FilterKey, Filters } from "@/features/search/schemas";

/** True when a filter is set: not null, and not an empty list. */
export const hasValue = (v: Filters[FilterKey]) => (Array.isArray(v) ? v.length > 0 : v != null);
