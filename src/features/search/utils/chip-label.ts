import { capitalize } from "@/shared/utils/capitalize";
import { formatKm } from "@/shared/utils/format-km";
import { formatRinggit } from "@/shared/utils/format-ringgit";
import type { FilterKey, Filters } from "../schemas";
import { hasValue } from "./has-value";

/** The text on the chip for one filter, or null when the filter is not set. */
export function chipLabel({ key, filters: f }: { key: FilterKey; filters: Filters }): string | null {
  if (!hasValue(f[key])) return null;
  switch (key) {
    case "make":
      return f.make;
    case "model":
      return f.model;
    case "price_min":
      return f.price_min == null ? null : `From ${formatRinggit(f.price_min)}`;
    case "price_max":
      return f.price_max == null ? null : `Up to ${formatRinggit(f.price_max)}`;
    case "year_min":
      return `${f.year_min} or newer`;
    case "year_max":
      return `${f.year_max} or older`;
    case "mileage_max":
      return f.mileage_max == null ? null : `Under ${formatKm(f.mileage_max)}`;
    case "seats_min":
      return `${f.seats_min}+ seats`;
    case "transmission":
      return f.transmission === "auto" ? "Automatic" : "Manual";
    case "fuel":
      return f.fuel === "ev" ? "Electric" : f.fuel && capitalize(f.fuel);
    case "body":
      return f.body === "suv" || f.body === "mpv" ? f.body.toUpperCase() : f.body && capitalize(f.body);
    case "states":
      return f.states.join(", ");
    default: {
      const _exhaustive: never = key;
      return _exhaustive;
    }
  }
}
