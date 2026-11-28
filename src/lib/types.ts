import { z } from "zod";
import { BODY_TYPES, FUELS, MAKES, MODELS, STATES, TRAITS, TRANSMISSIONS } from "@/data/catalog";

// Each type here comes from a schema. Data from outside (JSON files, the LLM,
// HTTP bodies) is parsed with these schemas where it comes in.

/** What a buyer sees on a listing. */
export const ListingCardSchema = z.object({
  id: z.string(),
  title: z.string(),
  make: z.string(),
  model: z.string(),
  year: z.number(),
  price: z.number(),
  mileage: z.number(),
  transmission: z.enum(TRANSMISSIONS),
  fuel: z.enum(FUELS),
  body: z.enum(BODY_TYPES),
  seats: z.number(),
  cc: z.number(),
  colour: z.string(),
  state: z.enum(STATES),
  area: z.string(),
  description: z.string(),
});
export type ListingCard = z.infer<typeof ListingCardSchema>;

export const ListingSchema = ListingCardSchema.extend({
  /** Hidden ground truth for the retrieval eval. Never shown to the model. */
  traits: z.array(z.enum(TRAITS)),
});
export type Listing = z.infer<typeof ListingSchema>;

/** What the LLM returns for a search query. Every field is nullable so the
 *  model can say "not mentioned" instead of guessing. */
export const ParsedQuerySchema = z.object({
  make: z.enum(MAKES).nullable(),
  model: z.enum(MODELS).nullable(),
  body: z.enum(BODY_TYPES).nullable(),
  transmission: z.enum(TRANSMISSIONS).nullable(),
  fuel: z.enum(FUELS).nullable(),
  price_min: z.number().nullable(),
  price_max: z.number().nullable(),
  year_min: z.number().nullable(),
  year_max: z.number().nullable(),
  mileage_max: z.number().nullable(),
  seats_min: z.number().nullable(),
  states: z.array(z.enum(STATES)),
  /** Soft preferences that filters can't express, rewritten in English. */
  semantic_query: z.string().nullable(),
  needs_clarification: z.boolean(),
  clarifying_question: z.string().nullable(),
  /** Things the user asked for that this marketplace doesn't have. */
  unsupported: z.array(z.string()),
});
export type ParsedQuery = z.infer<typeof ParsedQuerySchema>;

export const FiltersSchema = ParsedQuerySchema.pick({
  make: true,
  model: true,
  body: true,
  transmission: true,
  fuel: true,
  price_min: true,
  price_max: true,
  year_min: true,
  year_max: true,
  mileage_max: true,
  seats_min: true,
  states: true,
});
export type Filters = z.infer<typeof FiltersSchema>;
export const FILTER_KEYS = FiltersSchema.keyof().options;
export type FilterKey = keyof Filters;

export const EMPTY_FILTERS: Filters = {
  make: null,
  model: null,
  body: null,
  transmission: null,
  fuel: null,
  price_min: null,
  price_max: null,
  year_min: null,
  year_max: null,
  mileage_max: null,
  seats_min: null,
  states: [],
};

// ── /api/search response ─────────────────────────────────────────────────────

/** How the query was read, other than by the LLM. See GLOSSARY.md. */
export const OTHER_MODES = ["cached", "fast-path", "demo-saved", "keyword-fallback", "edited"] as const;
export type SearchMode = "llm" | (typeof OTHER_MODES)[number];

const TimingSchema = z.object({ parse: z.number(), rank: z.number(), total: z.number() });
/** An AI search also has the LLM time split: first token, then the output. */
const LlmTimingSchema = TimingSchema.extend({ firstToken: z.number(), output: z.number() });

const SearchBase = {
  query: z.string(),
  demo: z.boolean(),
  filters: FiltersSchema,
  semanticQuery: z.string().nullable(),
  clarifyingQuestion: z.string().nullable(),
  unsupported: z.array(z.string()),
  notes: z.array(z.string()),
  total: z.number(),
  results: z.array(ListingCardSchema.extend({ score: z.number().optional() })),
};

export const SearchResponseSchema = z.discriminatedUnion("mode", [
  z.object({ ...SearchBase, mode: z.literal("llm"), timingMs: LlmTimingSchema }),
  z.object({ ...SearchBase, mode: z.enum(OTHER_MODES), timingMs: TimingSchema }),
]);
export type SearchResponse = z.infer<typeof SearchResponseSchema>;

// ── /api/ask response ────────────────────────────────────────────────────────

export const AskResponseSchema = z.object({
  grounded: z.boolean(),
  answer: z.string(),
  citations: z.array(z.object({ id: z.string(), title: z.string() })),
  retrieved: z.array(z.object({ id: z.string(), title: z.string(), score: z.number() })),
  demo: z.boolean().optional(),
});
export type AskResponse = z.infer<typeof AskResponseSchema>;

/** The body of every 4xx and 5xx response from the API routes. */
export const ApiErrorSchema = z.object({ error: z.string() });
