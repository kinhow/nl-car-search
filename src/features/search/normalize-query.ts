/** One key for queries that differ only in case and spaces. */
export const normalizeQuery = (q: string) => q.trim().toLowerCase().replace(/\s+/g, " ");
