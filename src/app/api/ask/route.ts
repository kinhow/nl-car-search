import { z } from "zod";
import { askAboutListing } from "@/features/ask/server/ask";
import { LISTING_BY_ID } from "@/features/listings/server/listings";
import { errorFields, log, requestIdOf } from "@/shared/server/log";

// The page sends { listingId, question }. The id becomes the listing here, at the edge.
const Body = z
  .object({ listingId: z.string(), question: z.string().trim().min(2).max(300) })
  .transform(({ listingId, question }, ctx) => {
    const listing = LISTING_BY_ID.get(listingId);
    if (!listing) {
      ctx.addIssue({ code: "custom", message: "Unknown listing" });
      return z.NEVER;
    }
    return { listing, question };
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
      listingId: body.data.listing.id,
      ...errorFields(err),
    });
    return Response.json({ error: "Couldn't answer right now. Please try again." }, { status: 500 });
  }
}
