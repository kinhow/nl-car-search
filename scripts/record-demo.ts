// Records real Claude results for the example searches, for demo mode.
// Run once with credits: npm run demo:record (needs ANTHROPIC_API_KEY).
import { writeFileSync } from "node:fs";
import { EXAMPLES } from "../src/features/search/examples";
import { normalizeQuery } from "../src/features/search/normalize-query";
import type { ParsedQuery } from "../src/features/search/schemas";
import { parseQuery } from "../src/features/search/server/parse-query";

const out: Record<string, ParsedQuery> = {};
for (const q of EXAMPLES) {
  out[normalizeQuery(q)] = await parseQuery(q);
  console.log("saved", q);
}
writeFileSync("src/features/search/server/data/demo-searches.json", `${JSON.stringify(out, null, 2)}\n`);
