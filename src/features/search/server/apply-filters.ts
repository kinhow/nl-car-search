import "server-only";
import type { Listing } from "@/features/listings/schemas";
import type { Filters } from "@/features/search/schemas";

export function applyFilters(listings: Listing[], f: Filters): Listing[] {
  return listings.filter(
    (l) =>
      (f.make == null || l.make === f.make) &&
      (f.model == null || l.model === f.model) &&
      (f.body == null || l.body === f.body) &&
      (f.transmission == null || l.transmission === f.transmission) &&
      (f.fuel == null || l.fuel === f.fuel) &&
      (f.price_min == null || l.price >= f.price_min) &&
      (f.price_max == null || l.price <= f.price_max) &&
      (f.year_min == null || l.year >= f.year_min) &&
      (f.year_max == null || l.year <= f.year_max) &&
      (f.mileage_max == null || l.mileage <= f.mileage_max) &&
      (f.seats_min == null || l.seats >= f.seats_min) &&
      (f.states.length === 0 || f.states.includes(l.state)),
  );
}

/** Default order when there's no semantic ranking: newest first, then cheapest. */
export function defaultSort(a: Listing, b: Listing) {
  return b.year - a.year || a.price - b.price;
}
