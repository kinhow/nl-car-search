import { z } from "zod";
import { askAboutListing } from "@/features/ask/server/ask";
import { LISTING_BY_ID } from "@/features/listings/server/listings";
import { errorFields, log, requestIdOf } from "@/shared/server/log";

const Body = z.object({
  listingId: z.string().refine((id) => LISTING_BY_ID.has(id), "Unknown listing"),
  question: z.string().trim().min(2).max(300),
});

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Send { listingId, question }." }, { status: 400 });
  try {
    return Response.json(await askAboutListing(body.data));
  } catch (err) {
    log({
      level: "error",
      event: "ask_failed",
      requestId: requestIdOf(req),
      listingId: body.data.listingId,
      ...errorFields(err),
    });
    return Response.json({ error: "Couldn't answer right now. Please try again." }, { status: 500 });
  }
}
