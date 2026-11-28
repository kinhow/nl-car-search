import "server-only";
import { z } from "zod";
import { normalizeQuery } from "@/features/search/normalize-query";
import { type ParsedQuery, ParsedQuerySchema } from "@/features/search/schemas";
import saved from "@/features/search/server/data/demo-searches.json";

// Recorded with an older schema? Then this fails at load and names the field, so run npm run demo:record again.
const SAVED = z.record(z.string(), ParsedQuerySchema).parse(saved);

/** A real Claude result recorded by `npm run demo:record`, or null. Demo mode shows it for the example searches. */
export const savedSearch = (q: string): ParsedQuery | null => SAVED[normalizeQuery(q)] ?? null;
