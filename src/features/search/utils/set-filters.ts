import { FILTER_KEYS, type Filters } from "../schemas";
import { hasValue } from "./has-value";

/** Only the filters that are set, for the JSON in the "What the AI did" panel. */
export const setFilters = (f: Filters) =>
  Object.fromEntries(FILTER_KEYS.filter((k) => hasValue(f[k])).map((k) => [k, f[k]]));
