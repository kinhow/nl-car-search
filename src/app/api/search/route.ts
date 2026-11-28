import { z } from "zod";
import { errorFields, log, requestIdOf } from "@/shared/server/log";
import { runSearch } from "@/features/search/server/run-search";
import { FiltersSchema } from "@/features/search/schemas";

const Body = z.object({
  query: z.string().trim().min(1).max(300),
  filters: FiltersSchema.optional(),
  semanticQuery: z.string().max(200).nullable().optional(),
});

export async function POST(req: Request) {
  const requestId = requestIdOf(req);
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Send { query: string } (max 300 characters)." }, { status: 400 });
  try {
    const result = await runSearch(body.data);
    // One line for each search, so the timing split can be read in production.
    log({ event: "search", requestId, mode: result.mode, matches: result.total, ms: result.timingMs });
    return Response.json(result);
  } catch (err) {
    log({ level: "error", event: "search_failed", requestId, ...errorFields(err) });
    return Response.json({ error: "Search failed. Please try again." }, { status: 500 });
  }
}
