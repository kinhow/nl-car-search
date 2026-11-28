import { z } from "zod";
import { BODY_TYPES, FUELS, STATES, TRAITS, TRANSMISSIONS } from "@/features/listings/catalog";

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
