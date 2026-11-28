import "server-only";
import listingsJson from "@/features/listings/data/listings.json";
import { type Listing, type ListingCard, ListingSchema } from "@/features/listings/schemas";

// Parsed once when the module loads, so a listings.json that doesn't match the schema fails at once, with the field named.
export const LISTINGS: Listing[] = ListingSchema.array().parse(listingsJson);
export const LISTING_BY_ID = new Map(LISTINGS.map((l) => [l.id, l]));

export function toCard({ traits: _hidden, ...card }: Listing): ListingCard {
  return card;
}
