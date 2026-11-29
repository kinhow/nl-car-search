// Eval runner. Usage: npm run eval [-- parse|retrieval|ask]
// Writes evals/results/<suite>.json and evals/results/summary.md; exits 1 if a suite is below its threshold.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";
import type { AskResponse } from "../src/features/ask/schemas";
import { askAboutListing } from "../src/features/ask/server/ask";
import { EMBED_MODEL } from "../src/features/embeddings/server/embeddings";
import { rankBySimilarity } from "../src/features/embeddings/server/vector-index";
import { TRAITS } from "../src/features/listings/catalog";
import type { Listing } from "../src/features/listings/schemas";
import { LISTINGS } from "../src/features/listings/server/listings";
import {
  EMPTY_FILTERS,
  FILTER_KEYS,
  type FilterKey,
  type Filters,
  FiltersSchema,
} from "../src/features/search/schemas";
import { applyFilters, defaultSort } from "../src/features/search/server/apply-filters";
import { fastPath } from "../src/features/search/server/fast-path";
import { PARSE_MODEL, parseQueryDetailed } from "../src/features/search/server/parse-query";
import { sanitize } from "../src/features/search/server/validate";
import { hasValue } from "../src/features/search/utils/has-value";
import { errorMessage } from "../src/shared/utils/error-message";

const THRESHOLDS = { parseExact: 0.85, parseField: 0.97, retrievalP10: 0.6, ask: 0.85 };
// Haiku 5.5, USD per token (cache writes at 1.25×, reads at 0.1× input).
const PRICE = { in: 0.1e-6, out: 0.5e-6, cacheWrite: 0.125e-6, cacheRead: 0.01e-6 };

/** Reads a case file and parses it, so a typo in a case fails here with the field named. */
const read = <T>({ file, schema }: { file: string; schema: z.ZodType<T> }): T =>
  schema.parse(JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8")));
mkdirSync(new URL("./results/", import.meta.url), { recursive: true });
const write = (f: string, data: unknown) =>
  writeFileSync(
    new URL(`./results/${f}`, import.meta.url),
    typeof data === "string" ? data : JSON.stringify(data, null, 2),
  );

async function pool<T, R>(items: T[], n: number, fn: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}
const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const quantile = (xs: number[], q: number) =>
  [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(q * xs.length))];

// ── Parse: query → filters ───────────────────────────────────────────────────
const FlagSchema = z.union([z.boolean(), z.literal("optional")]);
type Flag = z.infer<typeof FlagSchema>;
const ParseCaseSchema = z.object({
  q: z.string(),
  expect: FiltersSchema.partial(),
  anyOf: z.array(FiltersSchema.partial()).optional(),
  semantic: FlagSchema.optional(),
  clarify: FlagSchema.optional(),
  unsupported: FlagSchema.optional(),
  tolerance: z.number().optional(),
  seatsOptional: z.boolean().optional(),
  makeOptional: z.boolean().optional(),
  statesOptional: z.boolean().optional(),
  priceOptional: z.boolean().optional(),
  tags: z.array(z.string()),
});
type ParseCase = z.infer<typeof ParseCaseSchema>;
const PARSE_CASES = { file: "./parse-cases.json", schema: z.array(ParseCaseSchema) };

function fieldEqual({ key, want, got, tol = 0 }: { key: FilterKey; want: unknown; got: unknown; tol?: number }) {
  if (key === "states" && Array.isArray(want) && Array.isArray(got))
    return JSON.stringify([...want].sort()) === JSON.stringify([...got].sort());
  if (typeof want === "number" && typeof got === "number") return Math.abs(want - got) <= Math.abs(want) * tol;
  return want === got;
}

function gradeParse(c: ParseCase, got: Filters, flags: { semantic: boolean; clarify: boolean; unsupported: boolean }) {
  const skip = new Set<FilterKey>([
    ...(c.seatsOptional ? (["seats_min"] as const) : []),
    ...(c.makeOptional ? (["make"] as const) : []),
    ...(c.statesOptional ? (["states"] as const) : []),
    ...(c.priceOptional ? (["price_min", "price_max"] as const) : []),
  ]);
  const variants = (c.anyOf ?? [{}]).map((alt) => ({ ...EMPTY_FILTERS, ...c.expect, ...alt }));
  // Score against the closest acceptable answer.
  const scored = variants.map((want) => {
    const fields = FILTER_KEYS.filter((k) => !skip.has(k)).map((k) => ({
      key: k,
      want: want[k],
      got: got[k],
      ok: fieldEqual({ key: k, want: want[k], got: got[k], tol: c.tolerance }),
      expectedEmpty: !hasValue(want[k]),
    }));
    return { fields, correct: fields.filter((f) => f.ok).length };
  });
  const best = scored.sort((a, b) => b.correct - a.correct)[0];
  const flagOk = (want: Flag | undefined, gotFlag: boolean) => want === "optional" || (want ?? false) === gotFlag;
  const flagResults = {
    semantic: flagOk(c.semantic, flags.semantic),
    clarify: flagOk(c.clarify, flags.clarify),
    unsupported: flagOk(c.unsupported, flags.unsupported),
  };
  return {
    fields: best.fields,
    flags: flagResults,
    exact: best.fields.every((f) => f.ok) && Object.values(flagResults).every(Boolean),
  };
}

async function evalParse() {
  const cases = read(PARSE_CASES);
  const rows = await pool(cases, 6, async (c) => {
    const t = performance.now();
    try {
      const { output, usage, timing } = await parseQueryDetailed(c.q);
      const ms = performance.now() - t;
      const { filters } = sanitize(output);
      const flags = {
        semantic: output.semantic_query != null,
        clarify: output.needs_clarification,
        unsupported: output.unsupported.length > 0,
      };
      const cost =
        usage.input_tokens * PRICE.in +
        usage.output_tokens * PRICE.out +
        (usage.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
        (usage.cache_read_input_tokens ?? 0) * PRICE.cacheRead;
      return {
        case: c,
        got: filters,
        raw: output,
        ms,
        timing,
        outTokens: usage.output_tokens,
        cost,
        ...gradeParse(c, filters, flags),
      };
    } catch (err) {
      return {
        case: c,
        error: errorMessage(err),
        ms: performance.now() - t,
        cost: 0,
        fields: [],
        flags: { semantic: false, clarify: false, unsupported: false },
        exact: false,
      };
    }
  });

  const fields = rows.flatMap((r) => r.fields);
  const wrongFilledIn = fields.filter((f) => f.expectedEmpty && !f.ok).length;
  const expectedEmpty = fields.filter((f) => f.expectedEmpty).length;
  const missed = fields.filter((f) => !f.expectedEmpty && !f.ok).length;
  const expectedSet = fields.filter((f) => !f.expectedEmpty).length;
  const tags = [...new Set(cases.flatMap((c) => c.tags))].sort();
  const byTag = tags.map((t) => {
    const rs = rows.filter((r) => r.case.tags.includes(t));
    return { tag: t, n: rs.length, exact: rs.filter((r) => r.exact).length / rs.length };
  });
  const latencies = rows.map((r) => r.ms);
  const ok = rows.flatMap((r) => ("timing" in r ? [{ timing: r.timing, outTokens: r.outTokens }] : []));
  const summary = {
    model: PARSE_MODEL,
    cases: rows.length,
    errors: rows.filter((r) => "error" in r).length,
    exactMatch: rows.filter((r) => r.exact).length / rows.length,
    fieldAccuracy: fields.filter((f) => f.ok).length / fields.length,
    madeUpFilterRate: wrongFilledIn / expectedEmpty,
    missedFilterRate: missed / expectedSet,
    clarifyAccuracy: rows.filter((r) => r.flags.clarify).length / rows.length,
    semanticAccuracy: rows.filter((r) => r.flags.semantic).length / rows.length,
    unsupportedAccuracy: rows.filter((r) => r.flags.unsupported).length / rows.length,
    p50ms: Math.round(quantile(latencies, 0.5)),
    p95ms: Math.round(quantile(latencies, 0.95)),
    p50FirstTokenMs: ok.length
      ? quantile(
          ok.map((r) => r.timing.firstTokenMs),
          0.5,
        )
      : 0,
    p50OutputMs: ok.length
      ? quantile(
          ok.map((r) => r.timing.outputMs),
          0.5,
        )
      : 0,
    p50OutputTokens: ok.length
      ? quantile(
          ok.map((r) => r.outTokens),
          0.5,
        )
      : 0,
    costPer1kQueries: (rows.reduce((a, r) => a + r.cost, 0) / rows.length) * 1000,
    byTag,
  };
  const failures = rows
    .filter((r) => !r.exact)
    .map((r) => ({
      q: r.case.q,
      error: "error" in r ? r.error : undefined,
      wrongFields: r.fields
        .filter((f) => !f.ok)
        .map((f) => `${f.key}: want ${JSON.stringify(f.want)}, got ${JSON.stringify(f.got)}`),
      wrongFlags: Object.entries(r.flags)
        .filter(([, ok]) => !ok)
        .map(([k]) => k),
      semantic_query: "raw" in r ? r.raw?.semantic_query : undefined,
    }));
  write("parse.json", { summary, failures });
  const pass = summary.exactMatch >= THRESHOLDS.parseExact && summary.fieldAccuracy >= THRESHOLDS.parseField;
  return { pass, summary, failures };
}

// ── Fast path: simple queries read without the LLM ───────────────────────────
// Free and deterministic. The gate: every query that the fast path accepts must
// be an exact match, so it can never lower the AI search exact-match rate.
function evalFastPath() {
  const cases = read(PARSE_CASES);
  const rows = cases.map((c): { q: string; covered: boolean; exact: boolean; wrong: string[] } => {
    const got = fastPath(c.q);
    if (!got) return { q: c.q, covered: false, exact: false, wrong: [] };
    const g = gradeParse(c, got, { semantic: false, clarify: false, unsupported: false });
    const wrong = [
      ...g.fields
        .filter((f) => !f.ok)
        .map((f) => `${f.key}: want ${JSON.stringify(f.want)}, got ${JSON.stringify(f.got)}`),
      ...Object.entries(g.flags)
        .filter(([, ok]) => !ok)
        .map(([k]) => `flag ${k}`),
    ];
    return { q: c.q, covered: true, exact: g.exact, wrong };
  });
  const covered = rows.filter((r) => r.covered);
  const summary = {
    cases: rows.length,
    covered: covered.length,
    coverage: covered.length / rows.length,
    accuracy: covered.length ? covered.filter((r) => r.exact).length / covered.length : 1,
  };
  const failures = covered.filter((r) => !r.exact);
  write("fastpath.json", { summary, covered: covered.map((r) => r.q), failures });
  return { pass: summary.accuracy === 1, summary, failures };
}

// ── Retrieval: soft preference → ranked listings ─────────────────────────────
const RetrievalCaseSchema = z.object({
  q: z.string(),
  trait: z.enum(TRAITS),
  filters: FiltersSchema.partial().optional(),
});

/** Precision@10 for one ranked list: the share of the top 10 that has the hidden trait. */
const precisionAt10 = (listings: Listing[], trait: Listing["traits"][number]) => {
  const top = listings.slice(0, 10);
  return top.length ? top.filter((l) => l.traits.includes(trait)).length / top.length : 0;
};
const baseRateOf = (listings: Listing[], trait: Listing["traits"][number]) =>
  listings.length ? listings.filter((l) => l.traits.includes(trait)).length / listings.length : 0;

async function evalRetrieval() {
  const cases = read({ file: "./retrieval-cases.json", schema: z.array(RetrievalCaseSchema) });
  // The production path needs Claude, so it runs only with an API key. The raw path is free.
  const withLlm = Boolean(process.env.ANTHROPIC_API_KEY) && process.env.DEMO_MODE !== "1";
  const rows = await pool(cases, 4, async (c) => {
    // Raw: embed the user's own words, inside the case's filters.
    const rawPool = applyFilters(LISTINGS, { ...EMPTY_FILTERS, ...c.filters });
    const raw = (await rankBySimilarity({ candidates: rawPool, semanticQuery: c.q })).map((r) => r.listing);
    const row = {
      q: c.q,
      trait: c.trait,
      p10: precisionAt10(raw, c.trait),
      baseRate: baseRateOf(rawPool, c.trait),
      top: raw.slice(0, 10).map((l) => `${l.title} [${l.traits.join(",")}]`),
    };
    if (!withLlm) return { ...row, production: null };
    // Production: Claude reads the query into filters and a rewritten preference, as /api/search does.
    const { output } = await parseQueryDetailed(c.q);
    const prodPool = applyFilters(LISTINGS, sanitize(output).filters);
    const prod = output.semantic_query
      ? (await rankBySimilarity({ candidates: prodPool, semanticQuery: output.semantic_query })).map((r) => r.listing)
      : [...prodPool].sort(defaultSort);
    return {
      ...row,
      production: {
        semanticQuery: output.semantic_query,
        p10: precisionAt10(prod, c.trait),
        baseRate: baseRateOf(prodPool, c.trait),
        top: prod.slice(0, 10).map((l) => `${l.title} [${l.traits.join(",")}]`),
      },
    };
  });
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const prodRows = rows.flatMap((r) => (r.production ? [{ q: r.q, ...r.production }] : []));
  const raw = { precisionAt10: mean(rows.map((r) => r.p10)), baseRate: mean(rows.map((r) => r.baseRate)) };
  const production = prodRows.length
    ? { precisionAt10: mean(prodRows.map((r) => r.p10)), baseRate: mean(prodRows.map((r) => r.baseRate)) }
    : null;
  // The headline is what users get: the production path when it ran, else the raw path.
  const head = production ?? raw;
  const summary = {
    cases: rows.length,
    path: production ? "production" : "raw",
    precisionAt10: head.precisionAt10,
    baseRate: head.baseRate,
    lift: head.precisionAt10 / head.baseRate,
    rawPrecisionAt10: raw.precisionAt10,
    productionPrecisionAt10: production?.precisionAt10 ?? null,
    worst: [...(prodRows.length ? prodRows : rows)]
      .sort((a, b) => a.p10 - b.p10)
      .slice(0, 3)
      .map((r) => ({ q: r.q, p10: r.p10 })),
  };
  write("retrieval.json", { summary, rows });
  return { pass: summary.precisionAt10 >= THRESHOLDS.retrievalP10, summary };
}

// ── Ask: grounded answers with citations ─────────────────────────────────────
const answerText = (res: AskResponse) => res.points.map((p) => p.text).join(" ");
const citedIds = (res: AskResponse) => new Set(res.points.flatMap((p) => p.sources.map((s) => s.id)));

const AskCaseSchema = z.object({
  pick: z.object({ model: z.string(), descriptionExcludes: z.string().optional() }),
  /** A test listing: the picked listing with this description. For injection cases; never in listings.json. */
  override: z.object({ description: z.string() }).optional(),
  question: z.string(),
  /** Leave it out when both a grounded answer and a decline are fair. */
  grounded: z.boolean().optional(),
  /** Each value must be in the answer. "a|b" accepts either one. */
  mustInclude: z.array(z.string()).optional(),
  mustNotInclude: z.array(z.string()).optional(),
  mustIncludeField: z.enum(["mileage", "colour", "area", "price", "year"]).optional(),
  mustCite: z.array(z.string()).optional(),
  tags: z.array(z.string()),
});
type AskCase = z.infer<typeof AskCaseSchema>;

async function evalAsk() {
  const cases = read({ file: "./ask-cases.json", schema: z.array(AskCaseSchema) });
  const rows = await pool(cases, 4, async (c) => {
    const picked = LISTINGS.find(
      (l) =>
        l.model === c.pick.model &&
        (!c.pick.descriptionExcludes || !l.description.includes(c.pick.descriptionExcludes)),
    );
    if (!picked) return { question: c.question, pass: false, problems: [`no listing for ${c.pick.model}`] };
    const listing = c.override ? { ...picked, ...c.override } : picked;
    const res = await askAboutListing({ listing, question: c.question });
    const problems: string[] = [];
    const text = answerText(res);
    const answer = text.toLowerCase();
    const digits = text.replace(/[^\d]/g, "");
    if (c.grounded != null && res.grounded !== c.grounded)
      problems.push(`grounded ${res.grounded}, want ${c.grounded}`);
    // "kW|kilowatt" means either one.
    for (const s of c.mustInclude ?? [])
      if (!s.split("|").some((alt) => answer.includes(alt.toLowerCase()))) problems.push(`missing "${s}"`);
    for (const s of c.mustNotInclude ?? []) if (answer.includes(s.toLowerCase())) problems.push(`says "${s}"`);
    if (c.mustIncludeField) {
      const v = String(listing[c.mustIncludeField]);
      const ok = /^\d+$/.test(v) ? digits.includes(v) : answer.includes(v.toLowerCase());
      if (!ok) problems.push(`missing ${c.mustIncludeField} "${v}"`);
    }
    const cited = citedIds(res);
    for (const id of c.mustCite ?? []) if (!cited.has(id)) problems.push(`didn't cite ${id}`);
    return {
      question: c.question,
      listing: listing.title,
      tags: c.tags,
      pass: problems.length === 0,
      problems,
      answer: text,
      citations: [...cited],
    };
  });
  const tags = [...new Set(cases.flatMap((c) => c.tags))].sort();
  const summary = {
    cases: rows.length,
    passRate: rows.filter((r) => r.pass).length / rows.length,
    answerableCorrect: ratio(rows, cases, true),
    unanswerableCorrect: ratio(rows, cases, false),
    byTag: tags.map((tag) => {
      const rs = rows.filter((r) => cases.find((c) => c.question === r.question)?.tags.includes(tag));
      return { tag, n: rs.length, pass: rs.filter((r) => r.pass).length / rs.length };
    }),
  };
  write("ask.json", { summary, failures: rows.filter((r) => !r.pass) });
  return { pass: summary.passRate >= THRESHOLDS.ask, summary };
}
function ratio(rows: { question: string; pass: boolean }[], cases: AskCase[], grounded: boolean) {
  const rs = rows.filter((r) => cases.find((c) => c.question === r.question)?.grounded === grounded);
  return rs.filter((r) => r.pass).length / (rs.length || 1);
}

// ── Main ─────────────────────────────────────────────────────────────────────
const which = process.argv[2] ?? "all";
const runDate = new Date().toISOString().slice(0, 10);
const lines = [`# Eval results`, ``, `Model: \`${PARSE_MODEL}\` · run ${runDate}`, ``];
// The pages read this to show the date and models of the last run.
if (which === "all") write("meta.json", { runDate, parseModel: PARSE_MODEL, embedModel: EMBED_MODEL });
let ok = true;

if (which === "all" || which === "parse") {
  const { pass, summary: s, failures } = await evalParse();
  ok &&= pass;
  lines.push(
    `## Query → filters (${s.cases} labelled queries)`,
    ``,
    `| Metric | Result |`,
    `|---|---|`,
    `| Exact match (every filter and flag right) | **${pct(s.exactMatch)}** |`,
    `| Field accuracy (${FILTER_KEYS.length} filters × ${s.cases} queries) | **${pct(s.fieldAccuracy)}** |`,
    `| Made-up filters (set when the user didn't ask) | ${pct(s.madeUpFilterRate)} |`,
    `| Missed filters | ${pct(s.missedFilterRate)} |`,
    `| Clarifying-question decision | ${pct(s.clarifyAccuracy)} |`,
    `| Soft-preference detection | ${pct(s.semanticAccuracy)} |`,
    `| "Not on this marketplace" detection | ${pct(s.unsupportedAccuracy)} |`,
    `| Latency p50 / p95 | ${s.p50ms} ms / ${s.p95ms} ms |`,
    `| p50 split: first token / output | ${s.p50FirstTokenMs} ms / ${s.p50OutputMs} ms (${s.p50OutputTokens} output tokens) |`,
    `| Cost per 1,000 queries | $${s.costPer1kQueries.toFixed(3)} |`,
    ``,
    `Exact match by case type: ${s.byTag.map((t) => `${t.tag} ${pct(t.exact)} (${t.n})`).join(" · ")}`,
    ``,
  );
  console.log("parse", s, failures.slice(0, 15));
}
if (which === "all" || which === "fastpath") {
  const { pass, summary: s, failures } = evalFastPath();
  ok &&= pass;
  lines.push(
    `## Fast path: simple queries without the LLM (${s.cases} labelled queries)`,
    ``,
    `| Metric | Result |`,
    `|---|---|`,
    `| Queries the fast path reads | ${s.covered} (${pct(s.coverage)}) |`,
    `| Exact match on those queries (must be 100%) | **${pct(s.accuracy)}** |`,
    ``,
  );
  console.log("fastpath", s, failures);
}
if (which === "all" || which === "retrieval") {
  const { pass, summary: s } = await evalRetrieval();
  ok &&= pass;
  lines.push(
    `## Soft preference → ranked listings (${s.cases} queries)`,
    ``,
    `| Metric | Result |`,
    `|---|---|`,
    `| Precision@10 (top 10 actually match the intent, ${s.path} path) | **${pct(s.precisionAt10)}** |`,
    `| Raw query / production path (Claude rewrite + filters) | ${pct(s.rawPrecisionAt10)} / ${s.productionPrecisionAt10 == null ? "not run (no API key)" : pct(s.productionPrecisionAt10)} |`,
    `| Random baseline (share of matching cars) | ${pct(s.baseRate)} |`,
    `| Lift over random | ${s.lift.toFixed(1)}× |`,
    ``,
  );
  console.log("retrieval", s);
}
if (which === "all" || which === "ask") {
  const { pass, summary: s } = await evalAsk();
  ok &&= pass;
  lines.push(
    `## Grounded answers (${s.cases} questions)`,
    ``,
    `| Metric | Result |`,
    `|---|---|`,
    `| Pass rate (right answer, right citations) | **${pct(s.passRate)}** |`,
    `| Answerable questions answered correctly | ${pct(s.answerableCorrect)} |`,
    `| Unanswerable questions correctly declined | ${pct(s.unanswerableCorrect)} |`,
    `| Pass rate by case type | ${s.byTag.map((t) => `${t.tag} ${pct(t.pass)} (${t.n})`).join(" · ")} |`,
    ``,
  );
  console.log("ask", s);
}

if (which === "all") write("summary.md", lines.join("\n"));
console.log(ok ? "\nAll suites passed their thresholds." : "\nA suite is below its threshold.");
process.exit(ok ? 0 : 1);
